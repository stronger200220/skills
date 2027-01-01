import { fundo, surgir, texto, caixa, linha } from '/motor/desenho2d.js';
import { Mundo, terreno, arvore, nuvem, casa, rua, carro, boneco } from '/motor/mundo3d.js';
import { mistura, suave, acaso } from '/motor/motor.js';
let m; export const preparar = F => { m = new Mundo(F.W, F.H); };
const AGUA = '#2FA8F0', CANO = '#5B6B8C';
const ceu = c => fundo(c, { tipo: 'degrade', cores: ['#6CC4FF', '#CDEEFF', '#F4FBFF'] });
const titulo = (c, de, s, cor = '#fff') => surgir(c, de, 540, 270, () => texto(c, s, 0, 0, { tam: 104, cor }));
// gotas correndo por um caminho de pontos 3D
function fluxo(pts, ini, vel = 3) { const L = pts.slice(1).map((p, i) => Math.hypot(...p.map((v, k) => v - pts[i][k]))), tot = L.reduce((a, b) => a + b); const s = (m.c.t - ini) * vel; if (s < 0) return; for (let d = s % .7; d < Math.min(tot, s); d += .7) { let r = d, i = 0; while (r > L[i]) r -= L[i++]; m.esfera({ pos: pts[i].map((v, k) => mistura(v, pts[i + 1][k], r / L[i])), raio: .2, cor: AGUA, brilho: .5 }); } }
const cano = pts => { for (let i = 1; i < pts.length; i++) { m.cano(pts[i - 1], pts[i], { raio: .27, cor: CANO, alfa: .45 }); m.esfera({ pos: pts[i], raio: .29, cor: CANO, alfa: .45 }); } };
const reservatorio = (x, z, cheio) => m.em({ pos: [x, 0, z] }, () => { for (const a of [-.8, .8]) for (const b of [-.8, .8]) m.caixa({ pos: [a, 2.3, b], tam: [.22, 4.6, .22], cor: '#E9ECF5' }); m.caixa({ pos: [0, 2.3, 0], tam: [1.8, .16, 1.8], cor: '#E9ECF5' }); m.cilindro({ pos: [0, 4.7, 0], raio: 1.5, alt: .2, cor: '#F2F4FA' }); m.cilindro({ pos: [0, 4.8 + cheio * .9, 0], raio: 1.32, alt: cheio * 1.8, cor: AGUA, brilho: .3 }); m.cilindro({ pos: [0, 5.75, 0], raio: 1.45, alt: 1.95, cor: '#DDF2FF', alfa: .3 }); m.cone({ pos: [0, 7.05, 0], raio: 1.65, alt: .7, cor: '#FF7A5B' }); });
export const cenas = {
  gancho(c) {
    ceu(c); const g = c.vai(0, 5, 'linear');
    m.comecar(c, { de: [mistura(6, 2, g), 5, 15], para: [0, 1.7, 0], enquadra: 8 }); terreno(m, { lado: [9, 9] });
    casa(m, { pos: [-1.3, 0, -1.6], esc: 1.15 }); arvore(m, { pos: [3.2, 0, -2.4], esc: 1.2 }); arvore(m, { pos: [-3.6, 0, 1.6], esc: .8 });
    m.em({ pos: [1.2, 0, 1.6] }, () => { m.cano([0, 0, 0], [0, 1.5, 0], { raio: .13, cor: '#AEB6C9' }); m.cano([0, 1.45, 0], [.65, 1.45, 0], { raio: .13, cor: '#AEB6C9' }); m.cano([.65, 1.5, 0], [.65, 1.2, 0], { raio: .13, cor: '#AEB6C9' }); m.caixa({ pos: [0, 1.68, 0], rot: [0, c.vai('abre', .4) * 90, 0], tam: [.6, .12, .16], cor: '#FF5A5F' });
      const p = c.vai('torneira', .3); if (p > 0) { m.cilindro({ pos: [.65, 1.2 - .42 * p, 0], raio: .08, alt: .84 * p, cor: AGUA, brilho: .4 }); for (let i = 0; i < 8; i++) { const f = (c.t * 2 + acaso(i)) % 1; m.esfera({ pos: [.65 + Math.cos(i * 2.4) * f * .5, .35 + f * (1 - f) * 1.2, Math.sin(i * 2.4) * f * .5], raio: .06, cor: AGUA }); } } m.caixa({ pos: [.65, .18, 0], tam: [1.2, .36, 1], cor: '#F2F4FA' }); m.caixa({ pos: [.65, .36, 0], tam: [1, .04, .8], cor: AGUA }); });
    boneco(m, { pos: [-.4, 0, 2.2], rot: [0, 25, 0], fala: true, pose: [[0, 'apontar'], [c.quando('quem'), 'pensar']], humor: 'feliz' });
    nuvem(m, { pos: [-3 + g, 5.6, -3] }); m.terminar(); titulo(c, 'quem', 'QUEM EMPURRA\nA ÁGUA?', '#FFD23F');
  },
  captacao(c) {
    ceu(c); const g = c.vai(0, 4, 'linear'), cam = [[-3, .1, 1], [-.4, .1, 1], [-.4, 1.1, 1], [5.4, 1.1, 1]];
    m.comecar(c, { de: [mistura(-3, 1, g), 7, 16], para: [0, .8, 0], enquadra: 9.5 }); terreno(m, { lado: [11, 8] });
    m.caixa({ pos: [-3, .05, 0], tam: [4.4, .2, 7.2], r: .1, cor: AGUA, brilho: .15 }); for (let i = 0; i < 6; i++) m.caixa({ pos: [-4.4 + i * .5, .16, -2.8 + (i * 1.1 + c.t * .8) % 5.8], tam: [.9, .03, .1], r: .01, cor: '#BFE8FF' });
    cano(cam); fluxo(cam, c.quando('puxa'), 3.4); const b = c.vai('bomba', .4, 'mola'), tr = c.t > c.quando('puxa') ? Math.sin(c.t * 40) * .02 : 0;
    if (b > .01) m.em({ pos: [1.5, tr, 1], esc: b }, () => { m.caixa({ pos: [0, 1, 0], tam: [1.7, 1.9, 1.7], r: .2, cor: '#FFB52E' }); m.em({ pos: [0, 1.15, .9], rot: [0, 0, -c.t * 300] }, () => { m.em({ rot: [90, 0, 0] }, () => m.cilindro({ raio: .55, alt: .1, cor: '#fff' })); for (const r of [0, 60, 120]) m.caixa({ pos: [0, 0, .08], rot: [0, 0, r], tam: [.95, .14, .08], cor: '#5B6B8C' }); }); });
    boneco(m, { pos: [3.7, 0, 2.4], rot: [0, -20, 0], capacete: '#FFD23F', roupa: '#FF8A3D', pose: 'trabalhar' }); for (const [x, z] of [[4.4, -2.6], [2.6, -3], [.7, -2.7]]) arvore(m, { pos: [x, 0, z], tipo: 'pinheiro' }); m.terminar();
    titulo(c, 'bomba', '1. CAPTAÇÃO');
  },
  tratamento(c) {
    ceu(c); const g = c.vai(0, 6, 'linear'); m.comecar(c, { de: [mistura(4, -2, g), 8.5, 15], para: [0, .5, .3], enquadra: 10.5 }); terreno(m, { lado: [10, 8] });
    const afunda = c.vai('sujeira', 1.4, 'dois'), fil = c.vai('filtrada', .5), clo = c.t - c.quando('cloro');
    [[-2.6, '#9C8A5A', 1], [2.4, AGUA, fil]].forEach(([x, cor, k], i) => m.em({ pos: [x, 0, 0] }, () => { m.caixa({ pos: [0, .7, -1.9], tam: [4, 1.4, .25], cor: '#E9ECF5' }); m.caixa({ pos: [0, .22, 1.9], tam: [4, .44, .25], cor: '#E9ECF5' }); for (const s of [-1.9, 1.9]) m.caixa({ pos: [s, .5, 0], tam: [.25, 1, 4], cor: '#E9ECF5' });
      if (k > .02) m.caixa({ pos: [0, .5 * k, 0], tam: [3.6, .9 * k, 3.6], r: .05, cor: i ? AGUA : '#6FB6D8', alfa: i ? .6 : .38 });
      if (!i) for (let j = 0; j < 26; j++) m.esfera({ pos: [acaso(j) * 3.2 - 1.6, mistura(.55 + acaso(j + 50) * .45, .1, suave.dois(Math.min(1, afunda * (1 + acaso(j) * .5)))), acaso(j + 20) * 3.2 - 1.6], raio: .09 + acaso(j + 3) * .07, cor: '#8A6239' });
      else if (clo > 0) for (let j = 0; j < 14; j++) { const f = Math.min(1, Math.max(0, clo * 1.6 - j * .08)); if (f > 0 && f < 1) m.esfera({ pos: [acaso(j) * 2.4 - 1.2, 3.6 - 2.8 * f * f, acaso(j + 9) * 2.4 - 1.2], raio: .13, cor: '#ffffff', brilho: .6 }); } }));
    cano([[-.8, .6, 0], [.6, .6, 0]]); if (fil > 0) fluxo([[-.8, .6, 0], [.6, .6, 0]], c.quando('filtrada'), 2);
    boneco(m, { pos: [-.1, 0, 2.9], capacete: '#fff', roupa: '#38B08F', pose: 'explicar' }); arvore(m, { pos: [4.3, 0, -3.1] }); arvore(m, { pos: [-4.3, 0, -3.1] }); m.terminar(); titulo(c, 'estação', '2. TRATAMENTO');
    const et = (de, s, p) => surgir(c, de, ...m.projetar(p), () => { caixa(c, 0, 0, s.length * 34 + 60, 88, { cor: '#fff', r: 26 }); texto(c, s, 0, 3, { tam: 46, cor: '#241a3a', contorno: null }); }); et('sujeira', 'DECANTAÇÃO', [-2.3, 2.7, -1.9]); et('filtrada', 'FILTRO', [2.4, 2.7, -1.9]);
  },
  caixa(c) {
    ceu(c); const s = c.vai('sobe', 1.5, 'dois'), g = c.vai('gravidade', .8, 'dois'), sobe = [[-4.6, .3, .2], [-2, .3, .2], [-2, 4.8, .2]], desce = [[-2, 4.7, .9], [-2, .3, .9], [2.3, .3, .9], [2.3, 1, .4]];
    m.comecar(c, { de: [mistura(-5, 3, g), 6.5, 20], para: [mistura(-1.2, 0, g), 3, 0], enquadra: 11.5 }); terreno(m, { lado: [10.5, 8] }); reservatorio(-2, 0, .1 + .85 * s);
    cano(sobe); fluxo(sobe, c.quando('sobe'), 4); if (g > 0) { cano(desce); fluxo(desce, c.quando('gravidade'), 5); }
    casa(m, { pos: [3, 0, -1], esc: .95, cor: '#FFD9E0', telhado: '#7B5CF0' }); arvore(m, { pos: [.6, 0, -2.6] }); arvore(m, { pos: [4.5, 0, 2.6], esc: .7 }); boneco(m, { pos: [1, 0, 2.8], rot: [0, -15, 0], pose: [[0, 'apontarCima'], [c.quando('gravidade'), 'surpreso']], humor: g > 0 ? 'surpreso' : 'feliz' }); nuvem(m, { pos: [3, 7.2, -2], esc: .9 }); m.terminar();
    titulo(c, 'alto', '3. RESERVATÓRIO'); const [x, y] = m.projetar([-3.9, 5, 1]), [, y2] = m.projetar([-3.9, 1.4, 1]); linha(c, [[x, y], [x, y2]], { cor: '#FF5A5F', larg: 26, seta: true, p: g });
  },
  final(c) {
    ceu(c); const g = c.vai(0, 7, 'linear'), desce = [[-3.4, 4.7, -1.8], [-3.4, .35, -1.8], [-3.4, .35, 1], [4.4, .35, 1]];
    m.comecar(c, { de: [mistura(12, 4, g), 9, mistura(17, 21, g)], para: [0, 1.9, 0], enquadra: 13 }); terreno(m, { lado: [12, 10] }); reservatorio(-3.4, -2.4, .9); rua(m, { pos: [0, 0, 2.6], comp: 11.8, larg: 2.2 }); carro(m, { pos: [-5 + (c.t * 1.8) % 10, .05, 2.6], giro: c.t * 300, cor: '#7B5CF0' });
    cano(desce); fluxo(desce, 0, 4); casa(m, { pos: [.2, 0, -1.4], esc: .9 }); casa(m, { pos: [3.9, 0, -1.4], esc: .9, cor: '#D9F2D0', telhado: '#3FA17A' }); arvore(m, { pos: [2, 0, -3.6] }); arvore(m, { pos: [-5, 0, 0], esc: .8 });
    for (const [x, r] of [[-2, '#4D8DFF'], [0, '#FF7A45'], [2, '#38B08F']]) boneco(m, { pos: [x, 0, 4.3], roupa: r, fase: x, pele: x ? '#F2B98A' : '#9A6240', fala: !x, pose: [[0, x ? 'parado' : 'explicar'], [c.quando('peso'), 'comemorar']] }); nuvem(m, { pos: [3, 6.4, -4] }); m.terminar();
    titulo(c, 'peso', 'O PESO DA\nPRÓPRIA ÁGUA!', '#FFD23F');
  }
};
export function capa(c) { ceu(c); m.comecar(c, { de: [3, 5, 15], para: [-.3, 3.3, 0], enquadra: 8.5 }); terreno(m, { lado: [9, 7] }); reservatorio(-2, -1, .9); casa(m, { pos: [2.2, 0, -1.2] }); boneco(m, { pos: [.5, 0, 2.2], esc: 1.4, pose: 'surpreso', humor: 'surpreso' }); m.terminar(); texto(c, 'QUEM EMPURRA\nA SUA ÁGUA?', 540, 290, { tam: 112, cor: '#FFD23F' }); }
