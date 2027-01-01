import { texto, caixa, linha, confete, TINTA } from '/motor/desenho2d.js';
import { acaso, mistura, lim } from '/motor/motor.js';
import { camera, ator, forma, arco } from '/projeto/atuacao.js';
import { TITO, MENINO, MOCA, VOVO, VOVO_JOVEM, chapeu } from '/projeto/elenco.js';
const ROSA = '#FF8FB4';
// ---------- cenarios ----------
function loja(c, parede = ['#FFE3C2', '#FFD5A8']) {
  const { ctx } = c; ctx.fillStyle = parede[0]; ctx.fillRect(-200, -200, 1480, 2400); ctx.fillStyle = parede[1]; for (let x = -180; x < 1300; x += 180) ctx.fillRect(x, -200, 90, 2400);
  for (let i = 0; i < 8; i++) forma(ctx, i % 2 ? '#fff' : '#FF6F9F', g => { g.moveTo(-60 + i * 155, -40); g.lineTo(95 + i * 155, -40); g.lineTo(95 + i * 155, 150); g.arc(17.5 + i * 155, 150, 77.5, 0, Math.PI); g.closePath(); });
}
function balcao(c, y = 1230) { const { ctx } = c; forma(ctx, '#FF9DBD', g => g.rect(-100, y, 1300, 900)); for (let i = 0; i < 7; i++) { ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(-60 + i * 180, y + 60, 90, 900); } forma(ctx, '#fff', g => g.roundRect(-100, y - 30, 1300, 66, 20)); }
function sala(c) {
  const { ctx } = c; ctx.fillStyle = '#5B6FA8'; ctx.fillRect(-200, -200, 1480, 2400); ctx.fillStyle = '#6679B3'; for (let j = 0; j < 12; j++) for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(i * 150 + (j % 2) * 75 - 60, j * 130 + 40, 16, 0, 7); ctx.fill(); }
  caixa(c, 250, 470, 330, 400, { cor: '#BFE6FF', sombra: 0 }); linha(c, [[250, 280], [250, 660]], { larg: 8 }); linha(c, [[95, 470], [405, 470]], { larg: 8 });
  ctx.fillStyle = '#A9683F'; ctx.fillRect(-200, 1560, 1480, 700); ctx.fillStyle = TINTA; ctx.fillRect(-200, 1555, 1480, 9);
}
function poltrona(c, x, y, e = 1) { const { ctx } = c; ctx.save(); ctx.translate(x, y); ctx.scale(e, e); forma(ctx, '#C9503F', g => g.roundRect(-250, -760, 500, 760, 130)); forma(ctx, '#E0644F', g => g.roundRect(-330, -360, 150, 390, 60)); forma(ctx, '#E0644F', g => g.roundRect(180, -360, 150, 390, 60)); ctx.restore(); }
const manta = (c, x, y, e) => { const { ctx } = c; ctx.save(); ctx.translate(x, y); ctx.scale(e, e); forma(ctx, '#F2B84B', g => { g.moveTo(-185, 0); g.quadraticCurveTo(0, -46, 185, 0); g.lineTo(215, 330); g.lineTo(-215, 330); g.closePath(); }); ctx.lineWidth = 16; ctx.strokeStyle = '#D9923A'; for (const k of [90, 190]) { ctx.beginPath(); ctx.moveTo(-188 - k * .08, k); ctx.quadraticCurveTo(0, k - 40, 188 + k * .08, k); ctx.stroke(); } ctx.restore(); }; // cobre as pernas: o personagem parece sentado
// ---------- objetos ----------
function casquinha(c, x, y, e = 1, gira = 0) { const { ctx } = c; ctx.save(); ctx.translate(x, y); ctx.rotate(gira); ctx.scale(e, e); forma(ctx, '#E9A455', g => { g.moveTo(-52, 0); g.lineTo(0, 165); g.lineTo(52, 0); g.closePath(); }); forma(ctx, ROSA, g => g.arc(0, -35, 72, 0, 7)); forma(ctx, '#FFF1D6', g => g.arc(0, -125, 58, 0, 7)); forma(ctx, '#E5364B', g => g.arc(8, -192, 19, 0, 7)); ctx.restore(); }
function liquidificador(c, x, y, e, { cheio = 0, liga = 0 } = {}) { // (x,y) = base
  const { ctx, T } = c; ctx.save(); ctx.translate(x + Math.sin(T * 90) * 7 * liga, y); ctx.scale(e, e);
  forma(ctx, '#49C2B1', g => g.roundRect(-110, -150, 220, 150, 30)); forma(ctx, liga ? '#FFD23F' : '#fff', g => g.arc(0, -72, 28, 0, 7));
  const corpo = g => { g.moveTo(-125, -500); g.lineTo(125, -500); g.lineTo(92, -150); g.lineTo(-92, -150); g.closePath(); };
  forma(ctx, 'rgba(235,250,255,.75)', corpo, 0); ctx.save(); ctx.beginPath(); corpo(ctx); ctx.clip();
  if (cheio) { const h = -150 - 300 * cheio; ctx.fillStyle = ROSA; ctx.beginPath(); ctx.moveTo(-140, -140); for (let i = -140; i <= 140; i += 14) ctx.lineTo(i, h + Math.sin(i * .05 + T * 22) * 20 * liga); ctx.lineTo(140, -140); ctx.fill(); ctx.strokeStyle = '#FFD3E1'; ctx.lineWidth = 12; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(0, -215 - k * 75, 76, 20, 0, T * 20 * liga + k, T * 20 * liga + k + 3.6); ctx.stroke(); } } ctx.restore();
  ctx.beginPath(); corpo(ctx); ctx.lineWidth = 10; ctx.strokeStyle = TINTA; ctx.stroke(); ctx.restore();
}
function copo(c, x, y, e, { nivel = 1, canudo = 0 } = {}) { // (x,y) = base; canudo 0 a 1
  const { ctx } = c; ctx.save(); ctx.translate(x, y); ctx.scale(e, e); if (canudo > 0) { const d = (1 - canudo) * -420; ctx.globalAlpha = lim(canudo * 3); linha(c, [[10, -30 + d], [44, -330 + d], [112, -372 + d]], { cor: '#E5364B', larg: 22 }); ctx.globalAlpha = 1; }
  const corpo = g => { g.moveTo(-88, -230); g.lineTo(88, -230); g.lineTo(62, 0); g.lineTo(-62, 0); g.closePath(); }; forma(ctx, 'rgba(240,250,255,.6)', corpo, 0); ctx.save(); ctx.beginPath(); corpo(ctx); ctx.clip(); ctx.fillStyle = ROSA; ctx.fillRect(-100, -200 * nivel, 200, 210); ctx.restore(); ctx.beginPath(); corpo(ctx); ctx.lineWidth = 9; ctx.strokeStyle = TINTA; ctx.stroke(); ctx.restore();
}
function moldura(c, x, y, w, h, legenda, fn, { fundo = '#E8D2A6', cor = '#8C5A2E' } = {}) { // fn desenha em uma area de w x h centrada em 0,0
  const { ctx } = c; ctx.save(); ctx.translate(x, y); forma(ctx, cor, g => g.roundRect(-w / 2 - w * .07, -h / 2 - w * .07, w * 1.14, h + w * .14, w * .04)); ctx.save(); ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.clip(); ctx.fillStyle = fundo; ctx.fillRect(-w / 2, -h / 2, w, h); fn(); ctx.restore();
  ctx.lineWidth = 7; ctx.strokeStyle = TINTA; ctx.strokeRect(-w / 2, -h / 2, w, h); if (legenda) { caixa(c, 0, h / 2 + w * .02, w * .62, w * .15, { cor: '#F6D27A', linha: 6, r: 12, sombra: 4 }); texto(c, legenda, 0, h / 2 + w * .025, { tam: w * .085, cor: TINTA, contorno: null }); } ctx.restore();
}
const fotoAntiga = (c, x, y, w) => moldura(c, x, y, w, w * 1.1, 'FUNDADOR', () => { ator({ ...c, t: .4, voz: 0 }, VOVO_JOVEM, { x: 0, queixo: w * .3, esc: w / 520 }); c.ctx.fillStyle = 'rgba(150,100,40,.25)'; c.ctx.fillRect(-w, -w, w * 2, w * 2); });
// ---------- planos ----------
export const cenas = {
  gancho(c) { // o absurdo acontece antes de meio segundo
    const cai = .5, p = c.t / cai;
    camera(c, { z: [1.12, 1], foco: [560, 1000], treme: [cai, 34] }, () => {
      loja(c); fotoAntiga(c, 250, 480, 200);
      ator(c, TITO, { x: 850, queixo: 1060, esc: 1.2, pose: c.t < cai ? 'parado' : 'explicar', humor: c.t < cai + .6 && c.t > cai ? 'surpreso' : 'feliz', olhar: [-.8, .3] });
      balcao(c); liquidificador(c, 540, 1215, .85, { cheio: p > 1 ? .5 : 0 });
      if (p < 1) { const [x, y] = arco([260, 980], [545, 860], 260, p); casquinha(c, x, y, 1, 3.14 * p); }
      else for (let i = 0; i < 16; i++) { const q = c.t - cai, a = -Math.PI * acaso(i), v = 500 + acaso(i + 40) * 600; forma(c.ctx, i % 2 ? ROSA : '#FFF1D6', g => g.arc(545 + Math.cos(a) * v * q, 740 + Math.sin(a) * v * q + 1500 * q * q, 12 + acaso(i + 9) * 18, 0, 7), 6); }
      ator(c, MENINO, { x: 255, queixo: 1440, esc: 1.35, fala: true, pose: [[0, 'apontarCima'], [.55, 'comemorar']], humor: 'serio', olhar: [.8, -.6] });
    });
  },
  maluco(c) { camera(c, { z: [1, 1.1], foco: [540, 1000] }, () => { loja(c, ['#D9F2EC', '#C3E8DF']); ator(c, MOCA, { esc: 1.95, fala: true, pose: 'surpreso', humor: 'surpreso', olhar: [-.8, .2] }); }); },
  quanto(c) { camera(c, { z: [1, 1.05] }, () => { loja(c); fotoAntiga(c, 860, 500, 230); ator(c, TITO, { x: 470, esc: 1.75, fala: true, humor: 'feliz', olhar: [-.3, .5] }); balcao(c, 1660); }); },
  tudo(c) { camera(c, { z: [1, 1.22], foco: [540, 1150] }, () => { loja(c, ['#FFD9DF', '#FFC7D1']); ator(c, MENINO, { esc: 1.95, fala: true, humor: 'serio', pose: 'explicar', olhar: [.2, -.7] }); }); },
  bate(c) { const l = c.vai(.1, .2); camera(c, { z: [1, 1.15], foco: [540, 1000], treme: [.1, 8] }, () => { loja(c); balcao(c, 1400); liquidificador(c, 540, 1385, 1.9, { cheio: .5 + .2 * c.p, liga: l }); ator(c, TITO, { x: 960, queixo: 1180, esc: 1.1, humor: 'feliz', olhar: [-1, .3] }); }); },
  desperdicio(c) { camera(c, { z: [1, 1.06] }, () => { loja(c, ['#D9F2EC', '#C3E8DF']); ator(c, MOCA, { x: 420, esc: 1.6, queixo: 1330, fala: true, humor: 'serio', pose: 'apontar', olhar: [.9, 0] }); balcao(c, 1660); copo(c, 900, 1640, 1.5); }); },
  motivo(c) { camera(c, { z: [1, 1.25], foco: [540, 1100] }, () => { loja(c, ['#C9D3EE', '#BAC6E6']); ator(c, MENINO, { esc: 1.85, fala: true, humor: 'triste', olhar: [0, c.t > c.quando('Ele') ? -.5 : .9] }); }); },
  silencio(c) { camera(c, { z: [1.06, 1] }, () => { loja(c, ['#C9D3EE', '#BAC6E6']); ator(c, MOCA, { x: 300, queixo: 1230, esc: 1.35, humor: 'triste', olhar: [.1, .9] }); ator(c, TITO, { x: 780, queixo: 1180, esc: 1.4, humor: 'surpreso', olhar: [-.3, .9] }); balcao(c, 1560); copo(c, 540, 1540, 1.1); }); },
  canudo(c) { camera(c, { z: [1, 1.08], foco: [640, 1200] }, () => { loja(c); fotoAntiga(c, 190, 480, 220); ator(c, TITO, { x: 400, queixo: 1240, esc: 1.6, fala: true, pose: 'explicar', olhar: [.9, .6] }); balcao(c, 1440); copo(c, 830, 1420, 1.7, { canudo: c.vai('bora', .35, 'quica') }); }); },
  gole(c) {
    const g = c.vai(.5, 1.2, 'linear'); camera(c, { z: [1, 1.12], foco: [640, 1000] }, () => { sala(c); poltrona(c, 690, 1700, 1.25);
      ator(c, VOVO, { x: 690, queixo: 1130, esc: 1.3, humor: g > .9 ? 'surpreso' : 'feliz', olhar: [-.5, .7] }); manta(c, 690, 1440, 1.3); ator(c, MENINO, { x: 225, queixo: 1450, esc: 1.15, pose: 'explicar', olhar: [.9, -.7] }); copo(c, 560, 1395, 1, { nivel: 1 - .6 * g, canudo: 1 }); });
  },
  gosto(c) { const s = c.t > c.quando('conheço'); camera(c, { z: [1, 1.25], foco: [540, 1060] }, () => { sala(c); poltrona(c, 540, 2150, 1.9); ator(c, VOVO, { esc: 1.9, fala: true, humor: s ? 'surpreso' : 'serio', olhar: s ? [0, 0] : [.5, -.9] }); manta(c, 540, 1770, 1.9); }); },
  receita(c) { camera(c, { z: [1, 1.08] }, () => { sala(c); poltrona(c, 600, 1950, 1.5); ator(c, VOVO, { x: 600, queixo: 1290, esc: 1.55, fala: true, pose: 'explicar', olhar: [-.6, .2] }); manta(c, 600, 1670, 1.55); ator(c, TITO, { x: 185, queixo: 1180, esc: 1.25, humor: 'surpreso', olhar: [.9, .1] }); }); },
  foto(c) { camera(c, { z: [1, 1.35], foco: [540, 820], treme: [c.quando('foto'), 16] }, () => { loja(c); fotoAntiga(c, 540, 830, 620); }); },
  chefe(c) {
    const p = c.vai('volta', .45, 'quica'); camera(c, { z: [1, 1.08], foco: [540, 1000] }, () => { loja(c); ator(c, MOCA, { x: 905, queixo: 1010, esc: 1.05, pose: 'comemorar' }); ator(c, TITO, { x: 185, queixo: 1060, esc: 1.25, fala: true, pose: 'explicar', olhar: [.8, 0] });
      const e = 1.4, q = 1230; ator(c, { ...VOVO, extra: g => { g.translate(0, (1 - p) * -420); chapeu(g); } }, { x: 560, queixo: q, esc: e, humor: p > .5 ? 'feliz' : 'surpreso', olhar: [-.3, -.4] }); ator(c, MENINO, { x: 890, queixo: 1450, esc: 1.05, pose: 'comemorar', olhar: [-.8, -.6] }); confete(c, 'chefe'); });
  },
  retrato(c) { // retrato desenhado: fecha a historia sem fingir que e uma foto real
    camera(c, { z: [1.1, 1], foco: [540, 900] }, () => { loja(c); fotoAntiga(c, 235, 400, 250);
      moldura(c, 540, 1120, 780, 820, 'HOJE', () => { const k = { ...c, t: .4, voz: 0 }; ator(k, TITO, { x: -235, queixo: 50, esc: .9 }); ator(k, MOCA, { x: 235, queixo: 20, esc: .85 }); ator(k, { ...VOVO, extra: chapeu }, { x: 0, queixo: 130, esc: .98 }); ator(k, MENINO, { x: 215, queixo: 290, esc: .78 }); }, { fundo: '#BFE9F7', cor: '#C98A3A' }); });
  }
};
export function capa(c) { loja(c, ['#FFD9DF', '#FFC7D1']); texto(c, 'DERRETE\nTUDO!', 540, 400, { tam: 210, cor: '#FFD23F' }); liquidificador(c, 830, 1660, 1.4, { cheio: .45 }); casquinha(c, 810, 850, 1.15, 2.8); ator(c, MENINO, { x: 350, queixo: 1400, esc: 1.7, humor: 'surpreso', fala: false, pose: 'surpreso', olhar: [.8, -.3] }); }
