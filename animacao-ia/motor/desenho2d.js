// Pecas 2D: contorno grosso, cores chapadas. Todas recebem c (o contexto da cena) primeiro.
import { suave, lim, acaso } from '/motor/motor.js';
import { resolver } from '/motor/poses.js';
export const TINTA = '#241a3a';
const FONTE = '"Segoe UI Black","Arial Black",sans-serif';
export function fundo(c, { tipo = 'raios', cores = ['#7B5CF0', '#6A48E3'], centro = [.5, .42] } = {}) {
  const { ctx, W, H, T } = c; ctx.fillStyle = cores[0]; ctx.fillRect(0, 0, W, H); ctx.fillStyle = cores[1];
  if (tipo === 'raios') { const x = W * centro[0], y = H * centro[1], R = W + H; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + T * .06; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, R, a, a + Math.PI / 14); ctx.fill(); } }
  if (tipo === 'pontos') { const g = 90, d = T * 14 % g; for (let j = -1; j * g < H + g; j++) for (let i = -1; i * g < W + g; i++) { ctx.beginPath(); ctx.arc(i * g + (j & 1 ? g / 2 : 0) + d, j * g + d, 11, 0, 7); ctx.fill(); } }
  if (tipo === 'degrade') { const g = ctx.createLinearGradient(0, 0, 0, H); cores.forEach((k, i) => g.addColorStop(i / (cores.length - 1), k)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
}
// desenha fn com origem em (x,y), surgindo com mola a partir de "de" (segundo ou palavra) e sumindo em "ate"
export function surgir(c, de, x, y, fn, { ate, dur = .38, gira = 0 } = {}) {
  let e = c.vai(de, dur, 'mola'); if (ate !== undefined) e *= 1 - c.vai(ate, .2, 'entra'); if (e <= .001) return;
  const { ctx } = c; ctx.save(); ctx.translate(x, y); ctx.scale(e, e); ctx.rotate(gira * Math.PI / 180); fn(ctx); ctx.restore();
}
export function texto(c, s, x, y, { tam = 90, cor = '#fff', contorno = TINTA, grosso = .22, larg = c.W * .88, alinha = 'center', entre = 1.08, peso = 900 } = {}) {
  const { ctx } = c; ctx.save(); ctx.font = `${peso} ${tam}px ${FONTE}`; ctx.textAlign = alinha; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const ls = []; for (const par of String(s).split('\n')) { let l = ''; for (const w of par.split(' ')) { const n = l ? l + ' ' + w : w; if (l && ctx.measureText(n).width > larg) { ls.push(l); l = w; } else l = n; } ls.push(l); }
  ls.forEach((l, i) => { const yy = y + (i - (ls.length - 1) / 2) * tam * entre; if (contorno) { ctx.lineWidth = tam * grosso; ctx.strokeStyle = contorno; ctx.strokeText(l, x, yy, larg); } ctx.fillStyle = cor; ctx.fillText(l, x, yy, larg); }); ctx.restore(); return ls.length * tam * entre;
}
export function caixa(c, x, y, w, h, { cor = '#fff', borda = TINTA, linha = 9, r = 34, sombra = 12 } = {}) { // (x,y) = centro
  const { ctx } = c; ctx.save(); if (sombra) { ctx.fillStyle = 'rgba(20,12,40,.35)'; ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2 + sombra, w, h, r); ctx.fill(); }
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, r); ctx.fillStyle = cor; ctx.fill(); if (linha) { ctx.lineWidth = linha; ctx.strokeStyle = borda; ctx.stroke(); } ctx.restore();
}
export function selo(c, x, y, s, { r = 58, cor = '#FF5A5F' } = {}) { bola(c, x, y, r, cor); texto(c, s, x, y + 3, { tam: r * 1.1, contorno: null }); }
export function bola(c, x, y, r, cor, linha = 9) { const { ctx } = c; ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, 7); ctx.fillStyle = cor; ctx.fill(); if (linha) { ctx.lineWidth = linha; ctx.strokeStyle = TINTA; ctx.stroke(); } }
export function emoji(c, e, x, y, tam = 160) { const { ctx } = c; ctx.save(); ctx.font = `${tam}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000'; ctx.fillText(e, x, y); ctx.restore(); }
export function linha(c, pts, { cor = '#fff', larg = 14, p = 1, seta = false, contorno = TINTA } = {}) { // traca ate a fracao p
  const { ctx } = c; if (p <= 0) return; const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) tot += L[i] = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  let falta = tot * lim(p); const o = [pts[0]]; for (let i = 1; i < pts.length && falta > 0; i++) { const k = Math.min(1, falta / L[i]); o.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k]); falta -= L[i]; }
  if (o.length < 2) return; const [a, b] = o.slice(-2), an = Math.atan2(b[1] - a[1], b[0] - a[0]), s = larg * 2.6;
  const passa = (w, k) => { ctx.lineWidth = w; ctx.strokeStyle = k; ctx.beginPath(); o.forEach((q, i) => i ? ctx.lineTo(...q) : ctx.moveTo(...q)); if (seta) { ctx.moveTo(b[0] - s * Math.cos(an - .6), b[1] - s * Math.sin(an - .6)); ctx.lineTo(...b); ctx.lineTo(b[0] - s * Math.cos(an + .6), b[1] - s * Math.sin(an + .6)); } ctx.stroke(); };
  ctx.save(); ctx.lineCap = ctx.lineJoin = 'round'; if (contorno) passa(larg + 14, contorno); passa(larg, cor); ctx.restore();
}
export function barra(c, x, y, w, h, p, { cor = '#38D39F', fundo = '#fff' } = {}) { caixa(c, x, y, w, h, { cor: fundo, r: h / 2 }); const { ctx } = c; ctx.save(); ctx.beginPath(); ctx.roundRect(x - w / 2 + 5, y - h / 2 + 5, w - 10, h - 10, h / 2); ctx.clip(); ctx.fillStyle = cor; ctx.fillRect(x - w / 2, y - h / 2, w * lim(p), h); ctx.restore(); }
export function confete(c, de, n = 90) { const t = c.t - (typeof de === 'number' ? de : c.quando(de)); if (t < 0) return; const { ctx, W, H } = c, K = ['#FFD23F', '#FF5A5F', '#38D39F', '#4DB5FF', '#fff']; for (let i = 0; i < n; i++) { const x = W * acaso(i) + Math.sin(t * 3 + i) * 40, y = -60 - acaso(i + 99) * H * .7 + t * (520 + acaso(i + 7) * 420); ctx.save(); ctx.translate(x, y); ctx.rotate(t * 5 + i); ctx.fillStyle = K[i % 5]; ctx.fillRect(-13, -7 * Math.cos(t * 9 + i), 26, 14 * Math.cos(t * 9 + i)); ctx.restore(); } }
// Personagem original e configuravel. (x,y) = chao entre os pes; esc 1 = ~760 px de altura.
export function personagem(c, { x, y, esc = 1, pose = 'parado', humor = 'feliz', olhar = [0, 0], fala = true, espelho = false, pele = '#F2B98A', cabelo = '#3A2418', corte = 'topete', roupa = '#FF7A45', calca = '#35508F', oculos = false, bigode = false, avental, fone } = {}) {
  const { ctx, t } = c, a = resolver(pose, t), rad = Math.PI / 180, ln = 9, resp = Math.sin(t * 2.4) * 4;
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = 'rgba(20,12,40,.28)'; ctx.beginPath(); ctx.ellipse(0, 0, 150 * esc * (1 - a[5] * .3), 24 * esc, 0, 0, 7); ctx.fill();
  ctx.scale(espelho ? -esc : esc, esc); ctx.translate(0, -a[5] * 70); ctx.lineCap = ctx.lineJoin = 'round';
  const tubo = (pts, w, k) => { for (const [lw, cr] of [[w + ln * 2, TINTA], [w, k]]) { ctx.lineWidth = lw; ctx.strokeStyle = cr; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.stroke(); } };
  const forma = (k, f) => { ctx.beginPath(); f(); ctx.fillStyle = k; ctx.fill(); ctx.lineWidth = ln; ctx.strokeStyle = TINTA; ctx.stroke(); };
  for (const sd of [-1, 1]) { const g = a[4] * sd * rad, px = sd * 42 + Math.sin(g) * 130, py = -150 + Math.cos(g) * 130; tubo([[sd * 42, -170], [px, py]], 48, calca); forma('#2B2140', () => ctx.ellipse(px + 14, py + 4, 44, 23, 0, 0, 7)); }
  const braco = (sd, a1, a2) => { const o = [sd * 88, -352 + resp], k = [o[0] + sd * Math.sin(a1 * rad) * 98, o[1] + Math.cos(a1 * rad) * 98], m = [k[0] + sd * Math.sin(a2 * rad) * 96, k[1] + Math.cos(a2 * rad) * 96]; tubo([o, k, m], 40, roupa); forma(pele, () => ctx.arc(m[0], m[1], 31, 0, 7)); };
  const frente = a[3] > 195; braco(-1, a[0], a[1]); if (!frente) braco(1, a[2], a[3]);
  forma(roupa, () => { ctx.moveTo(-92, -388 + resp); ctx.quadraticCurveTo(0, -418 + resp, 92, -388 + resp); ctx.lineTo(104, -168); ctx.quadraticCurveTo(0, -146, -104, -168); ctx.closePath(); });
  if (avental) forma(avental, () => ctx.roundRect(-62, -320, 124, 160, 22)); else for (const k of [-320, -262, -204]) { ctx.beginPath(); ctx.arc(0, k, 8, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); }
  ctx.translate(olhar[0] * 6, resp * 1.4); ctx.rotate(Math.sin(t * 1.7) * .025); const cy = -545;
  if (corte === 'longo') forma(cabelo, () => ctx.roundRect(-172, cy - 150, 344, 320, 130));
  for (const sd of [-1, 1]) forma(pele, () => ctx.arc(sd * 152, cy + 14, 32, 0, 7));
  forma(pele, () => ctx.ellipse(0, cy, 156, 166, 0, 0, 7));
  if (corte !== 'careca') forma(cabelo, () => { ctx.moveTo(-160, cy - 20); ctx.bezierCurveTo(-185, cy - 205, 185, cy - 205, 160, cy - 20); if (corte === 'topete') { ctx.quadraticCurveTo(120, cy - 98, 30, cy - 92); ctx.quadraticCurveTo(-60, cy - 80, -112, cy - 100); } else ctx.quadraticCurveTo(0, cy - 150, -110, cy - 88); ctx.quadraticCurveTo(-140, cy - 70, -160, cy - 20); });
  if (corte === 'coque') forma(cabelo, () => ctx.arc(0, cy - 188, 54, 0, 7));
  if (fone) { for (const [w, k] of [[40, TINTA], [22, fone]]) { ctx.lineWidth = w; ctx.strokeStyle = k; ctx.beginPath(); ctx.arc(0, cy + 6, 178, Math.PI * 1.04, Math.PI * 1.96); ctx.stroke(); } for (const sd of [-1, 1]) forma(fone, () => ctx.roundRect(sd * 170 - 30, cy - 38, 60, 104, 26)); }
  const pisca = t % 3.4 > 3.27 ? .08 : 1, gr = humor === 'surpreso' ? 1.18 : 1;
  for (const sd of [-1, 1]) {
    forma('#fff', () => ctx.ellipse(sd * 60, cy + 2, 38 * gr, 43 * gr * pisca, 0, 0, 7)); if (pisca === 1) { ctx.fillStyle = TINTA; ctx.beginPath(); ctx.arc(sd * 60 + olhar[0] * 15, cy + 4 + olhar[1] * 17, 18, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(sd * 60 + olhar[0] * 15 + 6, cy - 3 + olhar[1] * 17, 6, 0, 7); ctx.fill(); }
    const sb = { feliz: [0, 0], surpreso: [-22, 0], serio: [8, 14], triste: [-4, -14] }[humor] || [0, 0]; ctx.lineWidth = 15; ctx.strokeStyle = corte === 'careca' ? TINTA : cabelo; ctx.beginPath(); ctx.moveTo(sd * 92, cy - 62 + sb[0]); ctx.quadraticCurveTo(sd * 62, cy - 78 + sb[0], sd * 32, cy - 62 + sb[0] + sb[1]); ctx.stroke();
    if (oculos) { ctx.lineWidth = 9; ctx.strokeStyle = TINTA; ctx.beginPath(); ctx.arc(sd * 60, cy + 2, 54, 0, 7); ctx.stroke(); }
  }
  ctx.fillStyle = 'rgba(255,90,95,.28)'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 102, cy + 62, 25, 16, 0, 0, 7); ctx.fill(); }
  ctx.lineWidth = 9; ctx.strokeStyle = TINTA; ctx.beginPath(); ctx.arc(0, cy + 38, 14, .3, 2.85); ctx.stroke();
  const ab = fala ? c.voz : 0, my = cy + 92;
  if (ab > .12 || humor === 'surpreso') { const h = humor === 'surpreso' ? 30 + ab * 14 : 10 + ab * 32; ctx.save(); ctx.beginPath(); ctx.ellipse(0, my, humor === 'surpreso' ? 28 : 46 - ab * 6, h, 0, 0, 7); ctx.fillStyle = '#7A1F35'; ctx.fill(); ctx.stroke(); ctx.clip(); ctx.fillStyle = '#FF7A8A'; ctx.beginPath(); ctx.ellipse(0, my + h, 32, h * .6, 0, 0, 7); ctx.fill(); ctx.restore(); }
  else { ctx.beginPath(); humor === 'triste' ? ctx.arc(0, my + 34, 38, -2.5, -.64) : humor === 'serio' ? (ctx.moveTo(-30, my), ctx.lineTo(30, my)) : ctx.arc(0, my - 28, 44, .5, 2.64); ctx.stroke(); }
  if (bigode) forma(cabelo, () => { ctx.moveTo(0, cy + 56); ctx.bezierCurveTo(50, cy + 42, 88, cy + 62, 96, cy + 86); ctx.quadraticCurveTo(40, cy + 90, 0, cy + 72); ctx.quadraticCurveTo(-40, cy + 90, -96, cy + 86); ctx.bezierCurveTo(-88, cy + 62, -50, cy + 42, 0, cy + 56); });
  if (frente) { ctx.rotate(-Math.sin(t * 1.7) * .025); braco(1, a[2], a[3]); }
  ctx.restore();
}
