// Camera e enquadramento para historias com dialogo. Copie para a pasta do canal e importe com /projeto/atuacao.js
import { personagem, TINTA } from '/motor/desenho2d.js';
import { mistura, suave, lim } from '/motor/motor.js';
// Camera: z = zoom inicial e final, foco = ponto que fica parado, treme = [segundo, forca]
export function camera(c, { z = [1, 1.06], foco = [540, 900], treme } = {}, fn) {
  const { ctx } = c, e = mistura(z[0], z[1], suave.dois(c.p)); let dx = 0, dy = 0;
  if (treme && c.t >= treme[0]) { const q = c.t - treme[0], f = treme[1] * Math.exp(-q * 7); dx = Math.sin(q * 70) * f; dy = Math.cos(q * 57) * f; }
  ctx.save(); ctx.translate(foco[0] + dx, foco[1] + dy); ctx.scale(e, e); ctx.translate(-foco[0], -foco[1]); fn(); ctx.restore();
}
// Ator: posiciona pelo QUEIXO, para o rosto nunca cair na faixa da legenda. fala so abre a boca de quem esta falando.
export function ator(c, P, { x = 540, queixo = 1380, esc = 1, fala = false, humor = 'feliz', pose = 'parado', ...o } = {}) {
  const { extra, ...visual } = P, y = queixo + 380 * esc; personagem(c, { x, y, esc, fala, humor, pose, ...visual, ...o });
  if (extra) naCabeca(c, { x, y, esc, olhar: o.olhar, espelho: o.espelho }, extra);
}
// Desenha preso a cabeca (chapeu, coroa, laco): origem no centro do rosto, topo do cabelo perto de y = -160
export function naCabeca(c, { x, y, esc, olhar = [0, 0], espelho }, fn) {
  const { ctx, t } = c; ctx.save(); ctx.translate(x, y); ctx.scale(espelho ? -esc : esc, esc); ctx.translate(olhar[0] * 6, Math.sin(t * 2.4) * 5.6); ctx.rotate(Math.sin(t * 1.7) * .025); ctx.translate(0, -545); fn(ctx); ctx.restore();
}
export function forma(ctx, cor, fn, linha = 9) { ctx.beginPath(); fn(ctx); ctx.fillStyle = cor; ctx.fill(); if (linha) { ctx.lineJoin = 'round'; ctx.lineWidth = linha; ctx.strokeStyle = TINTA; ctx.stroke(); } }
// Arremesso em arco: devolve [x, y] em p de 0 a 1
export const arco = (a, b, alto, p) => { const q = lim(p); return [mistura(a[0], b[0], q), mistura(a[1], b[1], q) - Math.sin(q * Math.PI) * alto]; };
