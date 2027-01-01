import { fundo, surgir, texto, caixa, bola, linha, personagem, confete, emoji } from '/motor/desenho2d.js';
import { acaso } from '/motor/motor.js';
const EU = { pele: '#C98A5B', cabelo: '#2A1A3E', corte: 'topete', roupa: '#FF7A45', calca: '#35508F', oculos: true };
const CORES = ['#FF4D5A', '#FFD23F', '#38D39F', '#3D8BFF'];
const sol = (c, x, y, r) => { const { ctx, T } = c; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + T * .5; linha(c, [[x + Math.cos(a) * r * 1.25, y + Math.sin(a) * r * 1.25], [x + Math.cos(a) * r * 1.55, y + Math.sin(a) * r * 1.55]], { cor: '#FFD23F', larg: 18 }); } bola(c, x, y, r, '#FFE066'); };
export const cenas = {
  gancho(c) {
    fundo(c, { tipo: 'raios', cores: ['#4DB5FF', '#3FA3EE'] });
    surgir(c, 0, 540, 330, () => texto(c, 'POR QUE O CÉU', 0, 0, { tam: 112 }));
    surgir(c, 'azul', 540, 490, () => texto(c, 'É AZUL?', 0, 0, { tam: 190, cor: '#FFD23F' }), { gira: -3 });
    surgir(c, 'branca', 800, 800, () => { sol(c, 0, 0, 105); });
    surgir(c, 'onde', 800, 1090, () => texto(c, '?', 0, 0, { tam: 230, cor: '#FF5A5F' }), { gira: 10 });
    personagem(c, { x: 370, y: 1840, esc: 1.35, ...EU, pose: [[0, 'acenar'], [c.quando('branca'), 'apontarCima'], [c.quando('Então'), 'pensar']], humor: c.t > c.quando('Então') ? 'serio' : 'feliz', olhar: [.7, -.6] });
  },
  mistura(c) {
    fundo(c, { tipo: 'pontos', cores: ['#3B2C78', '#463589'] });
    surgir(c, 0, 540, 260, () => texto(c, 'LUZ BRANCA =\nMISTURA DE CORES', 0, 0, { tam: 96 }));
    const abre = c.vai('mistura', .7);
    linha(c, [[60, 700], [430, 700]], { larg: 44, p: c.vai(.2, .5) });
    ['vermelho', 'amarelo', 'verde', 'azul'].forEach((n, i) => {
      const y = 480 + i * 150; linha(c, [[600, 700], [840, y]], { cor: CORES[i], larg: 34, p: abre });
      surgir(c, n, 890, y, () => bola(c, 0, 0, 62, CORES[i]));
    });
    const { ctx } = c; ctx.beginPath(); ctx.moveTo(520, 540); ctx.lineTo(670, 830); ctx.lineTo(370, 830); ctx.closePath(); ctx.fillStyle = '#D9F1FF'; ctx.fill(); ctx.lineWidth = 12; ctx.lineJoin = 'round'; ctx.strokeStyle = '#241a3a'; ctx.stroke();
    personagem(c, { x: 540, y: 1790, esc: 1.1, ...EU, pose: [[0, 'explicar'], [c.quando('vermelho'), 'apontarCima']], olhar: [.4, -.9] });
  },
  espalha(c) {
    fundo(c, { tipo: 'degrade', cores: ['#1E2A63', '#3E7BD6', '#9ADBFF'] });
    surgir(c, 'ar', 540, 240, () => texto(c, 'MOLÉCULAS DO AR', 0, 0, { tam: 92 }));
    const mol = [[300, 560], [620, 480], [830, 660], [420, 850], [720, 930], [220, 1080], [560, 1130], [880, 1180]];
    const pv = c.vai('vermelho', 1.1, 'dois'), te = c.t - c.quando('espalha');
    linha(c, [[-20, 700], [1120, 1010]], { cor: CORES[0], larg: 26, p: pv, seta: pv < 1 });
    mol.forEach(([x, y], i) => {
      const f = Math.sin(c.T * 3 + i * 2) * 10;
      if (te > 0) for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283 + i, L = 60 + (te * 260 + acaso(i * 9 + k) * 130) % 230; linha(c, [[x + Math.cos(a) * (L - 38), y + f + Math.sin(a) * (L - 38)], [x + Math.cos(a) * L, y + f + Math.sin(a) * L]], { cor: '#5AB2FF', larg: 13 }); }
      surgir(c, .1 + i * .06, x, y + f, () => { bola(c, -20, 0, 32, '#E8F4FF', 7); bola(c, 22, 0, 32, te > 0 ? '#7CC4FF' : '#E8F4FF', 7); });
    });
    if (te > 0) surgir(c, 'espalha', 540, 1300, () => { caixa(c, 0, 0, 760, 130, { cor: '#3D8BFF' }); texto(c, 'AZUL PARA TODO LADO', 0, 4, { tam: 58 }); });
    else surgir(c, 'vermelho', 540, 1300, () => { caixa(c, 0, 0, 720, 130, { cor: CORES[0] }); texto(c, 'VERMELHO PASSA', 0, 4, { tam: 62 }); });
  },
  tarde(c) {
    const { ctx, W, H } = c, q = c.vai('perde', 1.2, 'dois');
    fundo(c, { tipo: 'degrade', cores: ['#4DB5FF', '#BDE8FF'] }); ctx.globalAlpha = .25 + .75 * q; fundo(c, { tipo: 'degrade', cores: ['#46317F', '#FF6B4A', '#FFC45C'] }); ctx.globalAlpha = 1;
    sol(c, 210, 900 + q * 130, 110); ctx.fillStyle = '#2E2452'; ctx.beginPath(); ctx.ellipse(540, 1980, 1100, 840, 0, 0, 7); ctx.fill();
    surgir(c, 'atravessa', 540, 280, () => texto(c, 'MAIS AR\nNO CAMINHO', 0, 0, { tam: 116 }));
    const p = c.vai('atravessa', 1.3); [CORES[3], '#FF8A3D'].forEach((k, i) => linha(c, [[350, 860 + i * 60], [i ? 740 : 740 - q * 270, 890 + i * 70]], { cor: k, larg: 26, p, seta: true }));
    surgir(c, 'laranja', 540, 600, () => texto(c, 'SOBRA O LARANJA', 0, 0, { tam: 84, cor: '#FFB347' }), { gira: -2 });
    personagem(c, { x: 880, y: 1370, esc: .62, ...EU, espelho: true, pose: [[0, 'parado'], [c.quando('laranja'), 'surpreso']], humor: c.t > c.quando('laranja') ? 'surpreso' : 'feliz', olhar: [.9, 0] });
  },
  final(c) {
    fundo(c, { tipo: 'raios', cores: ['#FF8A5B', '#FF7A45'] }); confete(c, 'sol');
    surgir(c, 0, 540, 330, () => texto(c, 'PÔR DO SOL =', 0, 0, { tam: 116 }));
    surgir(c, 'luz', 540, 500, () => texto(c, 'LUZ QUE SOBROU', 0, 0, { tam: 108, cor: '#FFD23F' }), { gira: -2 });
    surgir(c, 'sabia', 810, 830, () => { caixa(c, 0, 0, 400, 190, { r: 60 }); emoji(c, '💬', -90, 0, 110); emoji(c, '👇', 80, 0, 110); }, { gira: 4 });
    personagem(c, { x: 400, y: 1850, esc: 1.35, ...EU, pose: [[0, 'explicar'], [c.quando('sol'), 'comemorar'], [c.quando('Você'), 'apontar']] });
  }
};
export function capa(c) {
  fundo(c, { tipo: 'raios', cores: ['#4DB5FF', '#3FA3EE'] });
  texto(c, 'O CÉU NÃO\nÉ AZUL?', 540, 400, { tam: 190, cor: '#FFD23F' }); sol(c, 840, 850, 120);
  personagem(c, { x: 420, y: 1860, esc: 1.5, ...EU, pose: 'surpreso', humor: 'surpreso', olhar: [.7, -.6] });
}
