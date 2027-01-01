// Nucleo: linha do tempo, palavras, legendas, audio, transicoes e exportacao.
import { montarMP4 } from '/motor/mp4.js';
import { mixar, envelope } from '/motor/som.js';
import * as ed from '/motor/edicao.js';
const TAM = { vertical: [1080, 1920], horizontal: [1920, 1080], quadrado: [1080, 1080] };
const post = (u, b) => fetch(u, { method: 'POST', body: b });
export const log = s => post('/log', String(s));
export const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mistura = (a, b, p) => a + (b - a) * p;
export const suave = { linear: p => p, entra: p => p * p * p, sai: p => 1 - (1 - p) ** 3, dois: p => p < .5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2, mola: p => p >= 1 ? 1 : p <= 0 ? 0 : 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2, quica: p => { const n = 7.5625, d = 2.75; return p < 1 / d ? n * p * p : p < 2 / d ? n * (p -= 1.5 / d) * p + .75 : p < 2.5 / d ? n * (p -= 2.25 / d) * p + .9375 : n * (p -= 2.625 / d) * p + .984375; } };
export const acaso = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }; // deterministico
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9%]/g, '');

// Narracao unica (ex.: Google AI Studio): corta nas pausas mais proximas do ponto esperado pelo tamanho dos textos.
function dividir(ac, buf, falas) {
  const d = buf.getChannelData(0), sr = buf.sampleRate, j = Math.floor(sr / 50), nv = []; for (let i = 0; i + j <= d.length; i += j) { let s = 0; for (let k = i; k < i + j; k++) s += d[k] * d[k]; nv.push(Math.sqrt(s / j)); }
  const lm = nv.reduce((a, b) => Math.max(a, b), 0) * .04, sil = []; let q = -1; nv.forEach((v, i) => { if (v < lm) { if (q < 0) q = i; } else if (q >= 0) { if (i - q >= 8) sil.push({ m: (q + i) / 100, l: (i - q) / 50 }); q = -1; } });
  const tot = falas.reduce((a, f) => a + f.length, 0), cortes = [0]; let ac0 = 0;
  for (const f of falas.slice(0, -1)) { ac0 += f.length; const e = buf.duration * ac0 / tot, m = sil.filter(s => s.m > cortes.at(-1) + .4 && Math.abs(s.m - e) < 3.5).sort((a, b) => (b.l - .35 * Math.abs(b.m - e)) - (a.l - .35 * Math.abs(a.m - e)))[0]; if (!m) throw Error('Nao achei uma pausa perto de ' + e.toFixed(1) + 's na narracao. Grave um arquivo por cena (audio/<id>.wav).'); cortes.push(m.m); }
  cortes.push(buf.duration); log('narracao dividida em: ' + cortes.map(x => x.toFixed(2)).join(' | '));
  return falas.map((_, i) => { const a = Math.floor(cortes[i] * sr), b = Math.floor(cortes[i + 1] * sr), o = ac.createBuffer(1, b - a, sr); o.copyToChannel(d.slice(a, b), 0); return o; });
}
async function carregar() {
  const pega = async u => { const r = await fetch(u); return r.ok ? r : null; };
  const roteiro = await (await pega('/projeto/roteiro.json')).json();
  const [W, H] = TAM[roteiro.formato || 'vertical'], ac = new OfflineAudioContext(2, 1, 48000);
  const pausa = roteiro.pausa ?? .25; let ini = 0, partes = null; const cenas = [];
  const EXT = ['wav', 'mp3', 'm4a', 'aac', 'ogg', 'webm'];
  for (const e of EXT) { const r = await pega('/projeto/audio/narracao.' + e); if (r) { partes = dividir(ac, await ac.decodeAudioData(await r.arrayBuffer()), roteiro.cenas.map(c => c.fala || '')); break; } }
  for (const c of roteiro.cenas) {
    if (!/^[\w-]+$/.test(c.id)) throw Error(`id de cena invalido: "${c.id}" (use letras, numeros, _ ou -)`);
    let buf = null, meta = null;
    for (const e of EXT) { const r = await pega(`/projeto/audio/${c.id}.${e}`); if (r) { buf = await ac.decodeAudioData(await r.arrayBuffer()); break; } }
    if (partes) buf = partes[cenas.length];
    else if (buf) { const r = await pega(`/projeto/audio/${c.id}.json`); if (r) meta = await r.json(); }
    const fala = c.fala || '', toks = [...fala.matchAll(/\S+/g)].map(m => ({ txt: m[0], pos: m.index }));
    // corta o silencio do fim, que as vozes sinteticas deixam longo
    let fim = fala.length / 15, comeco = 0;
    if (buf) { const d = buf.getChannelData(0); let i = d.length - 1; while (i > 0 && Math.abs(d[i]) < .01) i--; fim = Math.min(buf.duration, i / buf.sampleRate + .12); let j = 0; while (j < i && Math.abs(d[j]) < .01) j++; comeco = j / buf.sampleRate; }
    const marcas = meta?.palavras?.length ? meta.palavras : null;
    if (marcas) for (const k of toks) { const m = marcas.find(([p]) => p >= k.pos && p < k.pos + k.txt.length); k.t = m ? m[1] : null; }
    else { const pesos = toks.map(k => k.txt.length + 1.5 + (/[.!?…]$/.test(k.txt) ? 5 : /[,;:]$/.test(k.txt) ? 2.5 : 0)), tot = pesos.reduce((a, b) => a + b, 0); let s = 0; toks.forEach((k, i) => { k.t = comeco + (fim - comeco) * s / tot; s += pesos[i]; }); }
    toks.forEach((k, i) => { if (k.t == null) k.t = i ? toks[i - 1].t + .12 : comeco; });
    toks.forEach((k, i) => k.f = toks[i + 1]?.t ?? fim);
    let dur = Math.max(fim + pausa, c.minimo || 0);
    if (c.video) { const v = c.video = { de: 0, ...c.video }, f = await ed.fonte(v.fonte); v.ate = Math.min(v.ate ?? f.dur, f.dur); if (v.ate <= v.de) throw Error(`Cena "${c.id}": "ate" precisa ser maior que "de" (a gravacao tem ${f.dur.toFixed(2)}s)`); const d = (v.ate - v.de) / (v.velocidade || 1); if (!fala && !buf) dur = d; else if (d < dur - .05) log(`AVISO: cena "${c.id}": o trecho tem ${d.toFixed(1)}s e a fala ${dur.toFixed(1)}s; o ultimo quadro fica parado`); }
    cenas.push({ ...c, ini, dur, buf, palavras: toks, tr: c.transicao || (c.video ? 'corte' : roteiro.transicao || 'deslizar') }); ini += dur;
  }
  return { roteiro, W, H, cenas, total: ini + (roteiro.sobra ?? .5), fps: roteiro.fps || 30 };
}
export function quando(cena, palavra, n = 1) {
  if (palavra === undefined) return 0;
  if (typeof palavra === 'number') return palavra;
  const alvo = norm(palavra); let k = 0;
  for (const p of cena.palavras) if (norm(p.txt) === alvo && ++k === n) return p.t;
  throw Error(`Cena "${cena.id}": a palavra "${palavra}" (ocorrencia ${n}) nao esta na fala.`);
}
function legenda(ctx, F, cena, t) {
  const cfg = { ativa: true, y: .76, cor: '#fff', destaque: '#FFD23F', tam: 74, ...F.roteiro.legenda, ...cena.legenda };
  if (!cfg.ativa || !cena.palavras.length) return;
  if (!cena.grupos) {
    cena.grupos = []; let g = null;
    for (const p of cena.palavras) { if (!g || g.length >= 4 || g.map(q => q.txt).join(' ').length + p.txt.length > 19 || /[.!?…,:;]$/.test(g.at(-1).txt)) cena.grupos.push(g = []); g.push(p); }
    // evita palavra orfa: junta ao grupo anterior ou puxa uma palavra dele
    for (let i = cena.grupos.length - 1; i > 0; i--) { const a = cena.grupos[i - 1], b = cena.grupos[i]; if (b.length > 1 || a.length < 2 || /[.!?…,:;]$/.test(a.at(-1).txt)) continue; if ([...a, ...b].map(q => q.txt).join(' ').length <= 23) { a.push(...b); cena.grupos.splice(i, 1); } else b.unshift(a.pop()); }
  }
  const g = cena.grupos.findLast(g => t >= g[0].t - .03); if (!g || t > g.at(-1).f + .25) return;
  ctx.save(); ctx.font = `900 ${cfg.tam}px "Segoe UI Black","Arial Black",sans-serif`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.lineJoin = 'round';
  const esp = cfg.tam * .27, ls = g.map(p => ctx.measureText(p.txt).width), tot = ls.reduce((a, b) => a + b, 0) + esp * (g.length - 1);
  const e = Math.min(1, F.W * .88 / tot) * mistura(.85, 1, suave.mola(lim((t - g[0].t + .03) / .14)));
  ctx.translate(F.W / 2, F.H * cfg.y); ctx.scale(e, e); let x = -tot / 2;
  g.forEach((p, i) => { ctx.lineWidth = cfg.tam * .24; ctx.strokeStyle = '#14101f'; ctx.strokeText(p.txt, x, 0); x += ls[i] + esp; }); x = -tot / 2;
  g.forEach((p, i) => { ctx.fillStyle = t >= p.t && t < p.f ? cfg.destaque : cfg.cor; ctx.fillText(p.txt, x, 0); x += ls[i] + esp; }); ctx.restore();
}
export async function principal() {
  const op = await (await fetch('/opcoes')).json(); if (op.modo === 'analisar') { await ed.analisar(op, log, async (c, n) => post('/saida/' + n, await c.convertToBlob({ type: 'image/png' }))); return post('/fim'); } if (op.modo === 'sincronizar') { await ed.sincronizar(op, log); return post('/fim'); }
  const F = await carregar(), { W, H, fps, cenas, total } = F;
  if (op.modo === 'tempos') { for (const c of cenas) await log(`${c.id}  inicio ${c.ini.toFixed(2)}s  dur ${c.dur.toFixed(2)}s  ${c.buf ? '' : '(SEM AUDIO)'}\n   ` + c.palavras.map(p => `${p.txt}@${p.t.toFixed(2)}`).join(' ')); await log(`total ${total.toFixed(2)}s`); return post('/fim'); }
  const mod = (await fetch('/projeto/cenas.js')).ok ? await import('/projeto/cenas.js') : { cenas: {} };
  await ed.carregarImagens(F);
  for (const c of cenas) if (!c.video && typeof mod.cenas[c.id] !== 'function') throw Error(`cenas.js nao exporta a cena "${c.id}"`);
  await mod.preparar?.(F);
  const env = envelope(F), tela = new OffscreenCanvas(W, H), ctx = tela.getContext('2d'), aux = new OffscreenCanvas(W, H), actx = aux.getContext('2d');
  const desenhaCena = (cx, c, t, i) => {
    const q = { ctx: cx, W, H, t, dur: c.dur, p: lim(t / c.dur), T: c.ini + t, i, cena: c, voz: env(c.ini + t), roteiro: F.roteiro,
      quando: (w, n) => quando(c, w, n), // segundo em que a palavra e dita
      vai: (de, d = .4, s = 'sai') => suave[s](lim((t - (typeof de === 'number' ? de : quando(c, de))) / d)) };
    cx.save(); cx.clearRect(0, 0, W, H); if (c.video) { ed.desenharVideo(q, F); cx.save(); mod.cenas[c.id]?.(q); cx.restore(); } else mod.cenas[c.id](q); ed.desenharElementos(q); cx.restore();
  };
  const quadro = async T => {
    let i = cenas.findLastIndex(c => T >= c.ini - 1e-6); if (i < 0) i = 0; const c = cenas[i], t = T - c.ini, D = .32;
    const tr = i ? c.tr : 'corte'; await ed.preparar(F, c, i, t); if (tr !== 'corte' && t < D) await ed.preparar(F, cenas[i - 1], i - 1, cenas[i - 1].dur + t);
    if (tr !== 'corte' && t < D) {
      const p = suave.dois(t / D), a = cenas[i - 1]; desenhaCena(actx, a, a.dur + t, i - 1);
      const velho = aux.transferToImageBitmap(); desenhaCena(actx, c, t, i);
      ctx.clearRect(0, 0, W, H);
      if (tr === 'circulo') { ctx.drawImage(velho, 0, 0); ctx.save(); ctx.beginPath(); ctx.arc(W / 2, H * .45, p * Math.hypot(W, H) * .62, 0, 7); ctx.clip(); ctx.drawImage(aux, 0, 0); ctx.restore(); }
      else if (tr === 'fusao') { ctx.drawImage(velho, 0, 0); ctx.globalAlpha = p; ctx.drawImage(aux, 0, 0); ctx.globalAlpha = 1; }
      else if (tr === 'flash') { ctx.drawImage(t < .06 ? velho : aux, 0, 0); ctx.fillStyle = `rgba(255,255,255,${t < .06 ? t / .06 : 1 - (t - .06) / (D - .06)})`; ctx.fillRect(0, 0, W, H); }
      else if (tr === 'zoom') { const z = (im, e, a) => { ctx.globalAlpha = a; ctx.drawImage(im, W / 2 - W * e / 2, H / 2 - H * e / 2, W * e, H * e); ctx.globalAlpha = 1; }; z(aux, 1.6 - .6 * p, 1); z(velho, 1 + p * 1.4, 1 - p); }
      else if (tr === 'deslizar') { ctx.drawImage(velho, -W * p, 0); ctx.drawImage(aux, W * (1 - p), 0); }
      else throw Error(`Transicao "${tr}" nao existe. Opcoes: corte, deslizar, circulo, fusao, flash, zoom`);
      velho.close();
    } else desenhaCena(ctx, c, t, i);
    legenda(ctx, F, c, t);
    if (F.roteiro.progresso ?? !cenas.some(c => c.video)) { ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(0, 0, W, 10); ctx.fillStyle = '#FFD23F'; ctx.fillRect(0, 0, W * lim(T / total), 10); }
  };
  const png = async (c, n) => post('/saida/' + n, await c.convertToBlob({ type: 'image/png' }));
  const capa = async () => { if (!mod.capa) return; ctx.save(); ctx.clearRect(0, 0, W, H); mod.capa({ ctx, W, H, t: 9, dur: 10, p: .9, T: 9, voz: .6, roteiro: F.roteiro, capa: true, quando: () => 0, vai: () => 1 }); ctx.restore(); await png(tela, 'capa.png'); };
  if (op.modo === 'quadros') { for (const T of op.quadros) { await quadro(Math.min(T, total - .01)); await png(tela, `quadros/${T.toFixed(2)}s.png`); } await capa(); return post('/fim'); }
  if (op.modo === 'folha') {
    const n = op.folha, col = Math.min(n, W > H ? 3 : 6), lw = W > H ? 560 : 330, lh = Math.round(lw * H / W), f = new OffscreenCanvas(col * lw, Math.ceil(n / col) * (lh + 34)), fx = f.getContext('2d');
    fx.fillStyle = '#111'; fx.fillRect(0, 0, f.width, f.height); fx.font = '22px Segoe UI';
    for (let k = 0; k < n; k++) { const T = total * (k + .5) / n; await quadro(T); const x = k % col * lw, y = Math.floor(k / col) * (lh + 34); fx.drawImage(tela, x + 3, y, lw - 6, lh); fx.fillStyle = '#fff'; fx.fillText(T.toFixed(2) + 's  ' + cenas.findLast(c => T >= c.ini).id, x + 8, y + lh + 24); }
    await png(f, 'folha.png'); await capa(); return post('/fim');
  }
  // video
  const som = await mixar(F, quando), nq = Math.round(total * fps), video = [], audio = []; let avcC, asc, erro;
  const cfg = { width: W, height: H, framerate: fps, bitrate: F.roteiro.bitrate || 9e6, avc: { format: 'avc' }, latencyMode: 'quality' }; let codec;
  for (const c of ['avc1.640028', 'avc1.4d0028', 'avc1.42e028']) if ((await VideoEncoder.isConfigSupported({ ...cfg, codec: c })).supported) { codec = c; break; }
  if (!codec) throw Error('Este navegador nao codifica H.264. Use Chrome ou Edge atualizado.');
  let antes = -1;
  const ve = new VideoEncoder({ error: e => erro = e, output: (k, m) => { if (m?.decoderConfig?.description) avcC = new Uint8Array(m.decoderConfig.description.slice?.(0) ?? m.decoderConfig.description); if (k.timestamp < antes) erro = Error('codificador reordenou quadros'); antes = k.timestamp; const d = new Uint8Array(k.byteLength); k.copyTo(d); video.push({ data: d, key: k.type === 'key' }); } });
  ve.configure({ ...cfg, codec }); let marca = 0;
  for (let k = 0; k < nq; k++) {
    if (erro) throw erro; await quadro(k / fps);
    const f = new VideoFrame(tela, { timestamp: Math.round(k * 1e6 / fps), duration: Math.round(1e6 / fps) }); ve.encode(f, { keyFrame: k % (fps * 2) === 0 }); f.close();
    while (ve.encodeQueueSize > 8) await new Promise(r => setTimeout(r, 4));
    if (k / nq >= marca) { await log(`renderizando ${Math.round(marca * 100)}%`); marca += .2; }
  }
  await ve.flush(); if (erro) throw erro;
  const aac = { codec: 'mp4a.40.2', sampleRate: 48000, numberOfChannels: 2, bitrate: 192000 }, ehAac = (await AudioEncoder.isConfigSupported(aac)).supported;
  const ae = new AudioEncoder({ error: e => erro = e, output: (k, m) => { if (m?.decoderConfig?.description) asc = new Uint8Array(m.decoderConfig.description.slice?.(0) ?? m.decoderConfig.description); const d = new Uint8Array(k.byteLength); k.copyTo(d); audio.push({ data: d }); } });
  ae.configure(ehAac ? aac : { ...aac, codec: 'opus', opus: { frameDuration: 20000 } });
  const [L, R] = [som.getChannelData(0), som.getChannelData(1)];
  for (let i = 0; i < L.length; i += 4800) { const n = Math.min(4800, L.length - i), d = new Float32Array(n * 2); d.set(L.subarray(i, i + n)); d.set(R.subarray(i, i + n), n); const a = new AudioData({ format: 'f32-planar', sampleRate: 48000, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(i / .048), data: d }); ae.encode(a); a.close(); }
  await ae.flush(); if (erro) throw erro;
  await post('/saida/video.mp4', montarMP4({ W, H, fps, video, avcC, audio, taxa: 48000, codecAudio: ehAac ? 'aac' : 'opus', asc: asc || [0x11, 0x90] }));
  await capa(); let pico = 0; for (const x of L) pico = Math.max(pico, Math.abs(x));
  await log(`${total.toFixed(1)}s, ${nq} quadros, ${codec}, audio ${ehAac ? 'aac' : 'opus'}, pico ${pico.toFixed(2)}`); await post('/fim');
}
