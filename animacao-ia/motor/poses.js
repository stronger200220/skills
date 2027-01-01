// Poses compartilhadas por personagens 2D e 3D. Angulos em graus: 0 = braco para baixo, 90 = para o lado, 180 = para cima.
// [braco esq, antebraco esq, braco dir, antebraco dir, balanco das pernas, pulo]   (dir = lado direito da TELA)
const s = Math.sin;
export const POSES = {
  parado: t => [14, 6 + 3 * s(t * 2), 14, 6 + 3 * s(t * 2 + 1), 0, 0],
  explicar: t => [32, 95 + 12 * s(t * 5), 32, 95 + 12 * s(t * 5 + 2), 0, 0],
  apontar: t => [16, 8, 84, 92 + 3 * s(t * 6), 0, 0],
  apontarCima: t => [16, 8, 104, 150 + 4 * s(t * 6), 0, 0],
  acenar: t => [14, 6, 100, 145 + 22 * s(t * 11), 0, 0],
  comemorar: t => [106 + 9 * s(t * 10), 152, 106 + 9 * s(t * 10 + 1), 152, 0, Math.abs(s(t * 7))],
  pensar: t => [22, -60, 26, 212 + 3 * s(t * 3), 0, 0],
  surpreso: t => [62, 150 + 5 * s(t * 18), 62, 150 + 5 * s(t * 18 + 1), 0, 0],
  andando: t => [22 * s(t * 8), 14 + 22 * s(t * 8), -22 * s(t * 8), 14 - 22 * s(t * 8), 28 * s(t * 8), Math.abs(s(t * 8)) * .18],
  trabalhar: t => [40, 100 + 30 * s(t * 9), 40, 100 + 30 * s(t * 9), 0, 0]
};
// pose: 'nome' ou lista [[segundo,'nome'],...] com mistura automatica entre elas
export function resolver(pose, t) {
  const f = n => { if (!POSES[n]) throw Error(`Pose "${n}" nao existe. Opcoes: ${Object.keys(POSES).join(', ')}`); return POSES[n](t); };
  if (!Array.isArray(pose)) return f(pose || 'parado');
  let i = pose.findLastIndex(([q]) => t >= q); if (i < 0) i = 0; const b = f(pose[i][1]); if (!i) return b;
  const p = Math.min(1, (t - pose[i][0]) / .28), e = p >= 1 ? 1 : 1 + 2.2 * (p - 1) ** 3 + 1.2 * (p - 1) ** 2, a = f(pose[i - 1][1]); return b.map((v, k) => a[k] + (v - a[k]) * e);
}
