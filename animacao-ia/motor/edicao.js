// Camada de edicao: desenha a gravacao da cena (zoom, foco, desfoque, facecam) e os elementos por cima.
import { suave, lim, mistura, quando } from '/motor/motor.js';
import { Fonte, Leitor, correlacionar } from '/motor/video.js';
import { texto, caixa, surgir, TINTA } from '/motor/desenho2d.js';
const fontes = {}, leitores = {}, imgs = {};
export const fonte = n => fontes[n] ||= Fonte.abrir(n);
// numero fixo ou quadros-chave [[segundo, valor], ...] com movimento suave
export const pista = (k, t, pad) => { if (k === undefined) return pad; if (!Array.isArray(k)) return k; if (!Array.isArray(k[0])) return k; let i = k.findLastIndex(([q]) => t >= q); if (i < 0) return k[0][1]; if (i === k.length - 1) return k[i][1]; const p = suave.dois(lim((t - k[i][0]) / (k[i + 1][0] - k[i][0]))), a = k[i][1], b = k[i + 1][1]; return Array.isArray(a) ? a.map((v, j) => mistura(v, b[j], p)) : mistura(a, b, p); };
export async function carregarImagens(F) { for (const c of F.cenas) for (const i of c.imagens || []) if (!imgs[i.arquivo]) { const r = await fetch('/projeto/' + i.arquivo); if (!r.ok) throw Error('Imagem nao encontrada: ' + i.arquivo); imgs[i.arquivo] = await createImageBitmap(await r.blob()); } }
export const tempoFonte = (v, t) => Math.min(v.ate - .001, v.de + t * (v.velocidade || 1));
const temCam = (F, c) => { const k = F.roteiro.facecam; return k && c.facecam !== false && c.video.fonte === (k.com || Object.keys(F.roteiro.fontes)[0]) ? k : null; };
export async function preparar(F, c, i, t) { // antes de desenhar: deixa os quadros decodificados
  if (!c.video) return; const ts = tempoFonte(c.video, t), pega = async (n, papel, q) => (leitores[`${n}|${papel}|${i % 2}`] ||= new Leitor(await fonte(n))).em(q);
  c._q = await pega(c.video.fonte, 'jogo', ts); const k = temCam(F, c); c._cam = k ? await pega(k.fonte, 'cam', Math.max(0, ts + (k.atraso || 0))) : null;
}
function cobrir(ctx, q, x, y, w, h, z = 1, foco = [.5, .5], rec) { const [rx, ry, rw, rh] = rec || [0, 0, 1, 1], L = q.displayWidth, A = q.displayHeight, sw0 = L * rw, sh0 = A * rh, e = Math.max(w / sw0, h / sh0) * z, sw = w / e, sh = h / e; ctx.drawImage(q, lim(L * (rx + rw * foco[0]) - sw / 2, L * rx, L * rx + sw0 - sw), lim(A * (ry + rh * foco[1]) - sh / 2, A * ry, A * ry + sh0 - sh), sw, sh, x, y, w, h); }
export function desenharVideo(q, F) {
  const { ctx, W, H, t, cena: c } = q, v = c.video, f = c._q; if (!f) return; const z = Math.max(1, pista(v.zoom, t, 1)), foco = pista(v.foco, t, [.5, .5]), bl = pista(v.desfoque, t, 0), k = temCam(F, c), modo = v.encaixe || 'cobrir';
  let tx = 0, ty = 0; if (v.tremor !== undefined) for (const s of [v.tremor].flat()) { const d = t - quando(c, s); if (d >= 0 && d < .45) { const a = 26 * (1 - d / .45); tx = Math.sin(d * 95) * a; ty = Math.cos(d * 120) * a; } }
  ctx.save(); ctx.translate(tx, ty); if (tx || ty) { ctx.translate(W / 2, H / 2); ctx.scale(1.05, 1.05); ctx.translate(-W / 2, -H / 2); }
  if (bl > .3) ctx.filter = `blur(${bl}px)`; const borda = bl > .3 ? bl * 2 : 0;
  if (modo === 'fundo') { ctx.filter = 'blur(38px) brightness(.55)'; cobrir(ctx, f, -80, -80, W + 160, H + 160); ctx.filter = bl > .3 ? `blur(${bl}px)` : 'none'; const h = W * (v.altura || .75), y = H * (v.y ?? .42) - h / 2; cobrir(ctx, f, 0, y, W, h, z, foco); }
  else if (modo === 'dividido' && c._cam) { const h = H * (k.divisao || .36); cobrir(ctx, f, -borda, h, W + borda * 2, H - h + borda, z, foco); ctx.filter = 'none'; cobrir(ctx, c._cam, 0, 0, W, h, 1, [.5, .5], k.recorte); ctx.fillStyle = TINTA; ctx.fillRect(0, h - 5, W, 10); }
  else cobrir(ctx, f, -borda, -borda, W + borda * 2, H + borda * 2, z, foco);
  ctx.restore();
  if (c._cam && modo !== 'dividido') { const w = W * (k.larg || .24), h = k.forma === 'circulo' ? w : w * (k.proporcao || .62), m = W * .025, cn = c.cantoFacecam || k.canto || 'sd', x = cn[1] === 'd' ? W - w - m : m, y = cn[0] === 's' ? m : H - h - m, r = k.forma === 'circulo' ? w / 2 : w * .08;
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = k.cor || '#fff'; ctx.fill(); ctx.shadowColor = 'transparent'; const b = k.borda ?? 5; ctx.beginPath(); ctx.roundRect(x + b, y + b, w - 2 * b, h - 2 * b, Math.max(0, r - b)); ctx.clip(); cobrir(ctx, c._cam, x + b, y + b, w - 2 * b, h - 2 * b, 1, [.5, .5], k.recorte); ctx.restore(); }
}
export function desenharElementos(q) {
  const { ctx, W, H, t, cena: c } = q, U = Math.min(W, H) / 1080;
  for (const o of c.imagens || []) { const im = imgs[o.arquivo], a = quando(c, o.em ?? 0), w = W * (o.larg || .3), h = w * im.height / im.width; surgir(q, a, W * (o.x ?? .5), H * (o.y ?? .5), () => { ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 30; ctx.drawImage(im, -w / 2, -h / 2, w, h); }, { ate: a + (o.dura || 2), gira: o.gira || 0 }); }
  for (const o of c.textos || []) {
    const a = quando(c, o.em ?? 0), d = o.dura || 1.8, u = t - a; if (u < 0 || u > d) continue; const est = o.estilo || 'carimbo', tam = (o.tam || (est === 'capitulo' ? 130 : est === 'rodape' ? 62 : 120)) * U, x = W * (o.x ?? .5), y = H * (o.y ?? (est === 'rodape' ? .86 : est === 'capitulo' ? .5 : .24)), cor = o.cor || (est === 'rodape' ? '#fff' : '#FFD23F');
    ctx.save(); ctx.globalAlpha = lim((d - u) / .18);
    if (est === 'carimbo') { const p = suave.entra(lim(u / .16)), e = mistura(2.6, 1, p) + (u > .16 && u < .3 ? Math.sin((u - .16) / .14 * Math.PI) * -.06 : 0); ctx.globalAlpha *= p; ctx.translate(x, y); ctx.rotate((o.gira ?? -4) * Math.PI / 180); ctx.scale(e, e); texto(q, o.txt, 0, 0, { tam, cor }); }
    else if (est === 'capitulo') { ctx.fillStyle = `rgba(10,8,22,${.62 * lim(u / .2)})`; ctx.fillRect(0, 0, W, H); const p = suave.sai(lim(u / .4)); ctx.translate(x + (1 - p) * -W * .5, y); texto(q, o.txt, 0, 0, { tam, cor }); ctx.fillStyle = cor; ctx.fillRect(-W * .16 * p, tam * .85, W * .32 * p, 10 * U); }
    else { const p = suave.mola(lim(u / .28)); ctx.translate(x, y); ctx.scale(p, p); if (est === 'etiqueta') { ctx.font = `900 ${tam}px "Segoe UI Black","Arial Black"`; caixa(q, 0, 0, ctx.measureText(o.txt).width + tam, tam * 1.7, { cor: o.fundo || '#6A3FE0', r: tam * .4 }); } texto(q, o.txt, 0, est === 'etiqueta' ? tam * .05 : 0, { tam, cor: est === 'etiqueta' ? o.cor || '#fff' : cor }); }
    ctx.restore();
  }
  if (c.cta) { const o = c.cta, a = quando(c, o.em ?? 0), d = o.dura || 3.2, u = t - a; if (u >= 0 && u < d) { const cl = 1.25, ok = u > cl, e = suave.mola(lim(u / .4)) * (1 - suave.entra(lim((u - d + .25) / .25))) * (1 - .1 * Math.max(0, 1 - Math.abs(u - cl) / .12)), s = o.texto || 'INSCREVA-SE', tam = 58 * U; ctx.save(); ctx.translate(W * (o.x ?? .5), H * (o.y ?? .82)); ctx.scale(e, e); ctx.font = `900 ${tam}px "Segoe UI Black"`; const w = ctx.measureText(s).width + 110 * U; caixa(q, 0, 0, w, 122 * U, { cor: ok ? '#4b4b57' : '#F0303C', r: 30 * U }); texto(q, ok ? o.depois || 'INSCRITO ✓' : s, 0, 3, { tam, contorno: null });
    const p = suave.dois(lim((u - .5) / .65)), mx = mistura(w * .8, w * .22, p), my = mistura(190, 18, p) * U; ctx.translate(mx, my); ctx.scale(2.6 * U, 2.6 * U); ctx.beginPath(); [[0, 0], [0, 25], [6, 19.5], [10.5, 29], [14.5, 27], [10, 18], [18, 17.5]].forEach((k, i) => i ? ctx.lineTo(...k) : ctx.moveTo(...k)); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 2.4; ctx.lineJoin = 'round'; ctx.strokeStyle = TINTA; ctx.stroke(); ctx.restore(); } }
}
// audio das gravacoes, na linha do tempo final
export async function audioCenas(F, ac, jogo, mic) {
  const M = F.roteiro.microfone; await Promise.all(F.cenas.map(async c => {
    const v = c.video; if (!v) return; const vel = v.velocidade || 1, ate = Math.min(v.ate, v.de + c.dur * vel);
    const toca = (b, dest, g) => { const s = ac.createBufferSource(), n = ac.createGain(), fim = c.ini + Math.min(c.dur, b.duration / vel); s.buffer = b; s.playbackRate.value = vel; n.gain.setValueAtTime(0, c.ini); n.gain.linearRampToValueAtTime(g, c.ini + .012); n.gain.setValueAtTime(g, Math.max(c.ini + .013, fim - .012)); n.gain.linearRampToValueAtTime(0, fim); s.connect(n).connect(dest); s.start(c.ini); s.stop(fim + .01); };
    const f = await fonte(v.fonte), vol = v.volume ?? (c.buf ? .25 : vel > 1.3 ? .3 : 1); if (vol > 0 && f.audios.length) toca(await f.trecho(ac, v.faixa || 0, v.de, ate), jogo, vol);
    if (M && c.microfone !== false && vel <= 1.3 && v.fonte === (M.com || Object.keys(F.roteiro.fontes)[0])) toca(await (await fonte(M.fonte)).trecho(ac, M.faixa || 0, v.de + (M.atraso || 0), ate + (M.atraso || 0)), mic, M.volume ?? 1);
  }));
}
export async function analisar(op, log, png) {
  const f = await fonte(op.analisar), hms = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`; await log(`${op.analisar}: ${hms(f.dur)} (${f.dur.toFixed(2)}s), ${f.video ? f.video.cfg.codedWidth + 'x' + f.video.cfg.codedHeight + ' ' + f.video.cfg.codec + ' ~' + (f.video.n / f.dur).toFixed(0) + ' fps' : 'sem video'}, faixas de audio: ${f.audios.map((a, i) => i + '=' + a.cfg.codec).join(', ') || 'nenhuma'}`); const res = { duracao: f.dur };
  if (f.audios.length) { const P = .05, v = await f.volumes(op.faixa, P), o = [...v].sort((a, b) => a - b), piso = o[Math.floor(o.length * .1)], alto = o[Math.floor(o.length * .95)], lm = op.limiar || Math.max(.004, Math.min(piso * 2.2, piso + (alto - piso) * .18)); const sil = []; let q = -1; for (let i = 0; i <= v.length; i++) if (i < v.length && v[i] < lm) { if (q < 0) q = i; } else if (q >= 0) { if ((i - q) * P >= op.minimo) sil.push([q * P, i * P]); q = -1; }
    const tr = []; let a = 0; for (const [s, e] of sil) { if (s + .12 - a > .3) tr.push([a, s + .12]); a = e - .15; } if (f.dur - a > .3) tr.push([Math.max(0, a), f.dur]); const jan = Math.round(1 / P), m = []; for (let i = 0; i + jan < v.length; i += jan / 2) { let s = 0; for (let k = i; k < i + jan; k++) s += v[k]; m.push([i * P, s / jan]); } const pic = []; for (const x of m.sort((a, b) => b[1] - a[1])) if (pic.length < 10 && pic.every(y => Math.abs(y[0] - x[0]) > 4)) pic.push(x);
    Object.assign(res, { limiar: lm, silencios: sil, trechos: tr, picos: pic.map(x => x[0]).sort((a, b) => a - b) }); const fx = l => l.map(([a, b]) => `${a.toFixed(2)}-${b.toFixed(2)}`).join('  '); await log(`silencios (>=${op.minimo}s, limiar ${lm.toFixed(4)}): ${sil.length}, soma ${sil.reduce((s, x) => s + x[1] - x[0], 0).toFixed(1)}s\n   ${fx(sil.slice(0, 60))}`); await log(`trechos com som: ${tr.length}\n   ${fx(tr.slice(0, 60))}`); await log('momentos mais altos: ' + res.picos.map(x => x.toFixed(1) + 's').join(', ')); }
  await fetch('/saida/analise.json', { method: 'POST', body: JSON.stringify(res) });
  if (f.video) { const n = op.folha || 24, L = new Leitor(f), V = f.video.cfg, w = 380, h = Math.round(w * V.codedHeight / V.codedWidth), col = 5, tl = new OffscreenCanvas(col * w, Math.ceil(n / col) * (h + 30)), x = tl.getContext('2d'); x.fillStyle = '#111'; x.fillRect(0, 0, tl.width, tl.height); x.font = '20px Segoe UI'; const de = op.de || 0, ate = op.ate || f.dur; for (let k = 0; k < n; k++) { const t = de + (ate - de) * (k + .5) / n, X = k % col * w, Y = Math.floor(k / col) * (h + 30); x.drawImage(await L.em(t), X + 2, Y, w - 4, h); x.fillStyle = '#fff'; x.fillText(`${t.toFixed(2)}s`, X + 8, Y + h + 22); } await png(tl, 'analise.png'); }
}
export async function sincronizar(op, log) { const [a, b] = op.sincronizar.split(',').map(s => s.split(':')), P = .01, L = 240, [A, B] = await Promise.all([[a], [b]].map(async ([[n, x]]) => { const f = await fonte(n); return f.volumes(+x || 0, P, 0, Math.min(L, f.dur)); })), r = correlacionar(A, B, P); await log(`atraso de "${b[0]}" em relacao a "${a[0]}": ${r.atraso.toFixed(2)}s (confianca ${r.confianca.toFixed(2)}, segundo melhor ${r.segundo.toFixed(2)})${r.confianca < .25 || r.confianca < r.segundo * 1.3 ? '\nAVISO: resultado fraco; confira com --quadros ou bata uma palma no inicio das gravacoes' : ''}`); }
