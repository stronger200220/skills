// Trilha e efeitos sintetizados na hora (sem direitos autorais de terceiros) + mixagem com a voz.
import { audioCenas } from '/motor/edicao.js';
const TX = 48000, nota = n => 440 * 2 ** ((n - 69) / 12);
const CLIMAS = { alegre: { bpm: 112, ac: [[60, 64, 67], [57, 60, 64], [65, 69, 72], [67, 71, 74]] }, calmo: { bpm: 84, ac: [[57, 60, 64], [65, 69, 72], [60, 64, 67], [67, 71, 74]] }, misterio: { bpm: 92, ac: [[57, 60, 64], [53, 57, 60], [62, 65, 69], [52, 56, 59]] } };
function toca(ac, dest, { f, f2, t, d, v = .2, tipo = 'sine', at = .005 }) { const o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(dest); o.start(t); o.stop(t + d + .02); }
function ruido(ac, dest, { t, d, v = .2, f = 2000, f2 = f, q = 1, tipo = 'bandpass', at = .01 }) { const b = ac.createBuffer(1, Math.ceil(TX * d), TX), a = b.getChannelData(0); let s = 1234567; for (let i = 0; i < a.length; i++) { s = s * 16807 % 2147483647; a[i] = s / 1073741823 - 1; } const n = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = b; fl.type = tipo; fl.Q.value = q; fl.frequency.setValueAtTime(f, t); fl.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(.0001, t + d); n.connect(fl).connect(g).connect(dest); n.start(t); }
export const EFEITOS = {
  pop: (a, d, t) => toca(a, d, { f: 380, f2: 900, t, d: .11, v: .3 }),
  whoosh: (a, d, t) => ruido(a, d, { t, d: .38, v: .3, f: 400, f2: 3200, q: .8, at: .16 }),
  ding: (a, d, t) => { toca(a, d, { f: 1318, t, d: .7, v: .16 }); toca(a, d, { f: 1976, t: t + .07, d: .8, v: .13 }); },
  clique: (a, d, t) => ruido(a, d, { t, d: .04, v: .4, f: 3000, q: 2, at: .001 }),
  impacto: (a, d, t) => { toca(a, d, { f: 150, f2: 42, t, d: .4, v: .6 }); ruido(a, d, { t, d: .14, v: .22, f: 700, f2: 200 }); },
  erro: (a, d, t) => { toca(a, d, { f: 220, t, d: .16, v: .16, tipo: 'square' }); toca(a, d, { f: 165, t: t + .17, d: .26, v: .16, tipo: 'square' }); },
  subida: (a, d, t) => toca(a, d, { f: 260, f2: 1100, t, d: .6, v: .15, tipo: 'triangle', at: .4 }),
  agua: (a, d, t) => { for (let i = 0; i < 5; i++) toca(a, d, { f: 420 + i * 97 % 300, f2: 900 + i * 131 % 400, t: t + i * .08, d: .09, v: .14 }); }
};
EFEITOS.camera = (a, d, t) => { ruido(a, d, { t, d: .05, v: .5, f: 5000, q: .7, at: .001 }); ruido(a, d, { t: t + .09, d: .07, v: .4, f: 3200, q: .7, at: .001 }); };
EFEITOS.capitulo = (a, d, t) => { toca(a, d, { f: 95, f2: 34, t, d: 1.3, v: .7 }); ruido(a, d, { t, d: .9, v: .16, f: 900, f2: 120 }); toca(a, d, { f: 392, t: t + .05, d: 1.1, v: .1, tipo: 'triangle' }); };
export function envelope(F) { // volume da voz 0..1, usado para abrir a boca
  const n = Math.ceil(F.total * 60) + 60, e = new Float32Array(n); let mx = .001;
  for (const c of F.cenas) if (c.buf) { const d = c.buf.getChannelData(0), sr = c.buf.sampleRate, j = Math.floor(sr / 60); for (let k = 0; k * j < d.length; k++) { let s = 0; for (let i = k * j; i < Math.min(d.length, k * j + j); i++) s += d[i] * d[i]; const ix = Math.round(c.ini * 60) + k; if (ix < n) { e[ix] = Math.sqrt(s / j); mx = Math.max(mx, e[ix]); } } }
  return T => { const i = Math.max(0, Math.round(T * 60)); return Math.min(1, ((e[i - 1] || 0) + (e[i] || 0) + (e[i + 1] || 0)) / 3 / mx * 1.7); };
}
export async function mixar(F, quando) {
  const ac = new OfflineAudioContext(2, Math.ceil(F.total * TX), TX), lim = ac.createDynamicsCompressor(); lim.threshold.value = -5; lim.knee.value = 3; lim.ratio.value = 12; lim.attack.value = .002; lim.release.value = .12; const sai = ac.createGain(); sai.gain.value = .85; lim.connect(sai).connect(ac.destination);
  const voz = ac.createGain(), fx = ac.createGain(), mus = ac.createGain(); fx.gain.value = F.roteiro.volumeEfeitos ?? .55; [voz, fx, mus].forEach(g => g.connect(lim));
  let pico = .01; for (const c of F.cenas) if (c.buf) for (const x of c.buf.getChannelData(0)) pico = Math.max(pico, Math.abs(x)); voz.gain.value = .8 / pico;
  F.cenas.forEach((c, i) => {
    if (c.buf) { const s = ac.createBufferSource(); s.buffer = c.buf; s.connect(voz); s.start(c.ini); }
    if (i && c.tr !== 'corte') EFEITOS[c.tr === 'flash' ? 'camera' : 'whoosh'](ac, fx, Math.max(0, c.ini - .05));
    for (const o of c.textos || []) if (o.som !== false && ['carimbo', 'capitulo', undefined].includes(o.estilo)) EFEITOS[o.estilo === 'capitulo' ? 'capitulo' : 'impacto'](ac, fx, c.ini + quando(c, o.em ?? 0) + (o.estilo === 'capitulo' ? 0 : .13));
    if (c.cta) { const a = c.ini + quando(c, c.cta.em ?? 0); EFEITOS.pop(ac, fx, a); EFEITOS.clique(ac, fx, a + 1.25); EFEITOS.ding(ac, fx, a + 1.32); }
    for (const s of c.sons || []) { if (!EFEITOS[s.som]) throw Error(`Som "${s.som}" nao existe. Opcoes: ${Object.keys(EFEITOS).join(', ')}`); EFEITOS[s.som](ac, fx, c.ini + (s.em === undefined ? 0 : quando(c, s.em, s.n))); }
  });
  if (F.cenas.some(c => c.video)) { const jg = ac.createGain(), mc = ac.createGain(); jg.gain.value = F.roteiro.volumeJogo ?? .7; jg.connect(lim); if (F.roteiro.microfone?.tratar !== false) { const hp = ac.createBiquadFilter(), pr = ac.createBiquadFilter(), cp = ac.createDynamicsCompressor(); hp.type = 'highpass'; hp.frequency.value = 90; pr.type = 'peaking'; pr.frequency.value = 3500; pr.gain.value = 3; cp.threshold.value = -26; cp.ratio.value = 4; mc.connect(hp).connect(pr).connect(cp).connect(lim); } else mc.connect(lim); await audioCenas(F, ac, jg, mc); }
  const nome = F.roteiro.musica ?? (F.cenas.some(c => c.video) ? 'nenhuma' : 'alegre');
  if (nome && nome !== 'nenhuma') {
    const base = F.roteiro.volumeMusica ?? .2; mus.gain.setValueAtTime(F.cenas[0].musica === false ? 0 : base, 0);
    for (const c of F.cenas) { const n = c.musica === false ? 0 : base; mus.gain.setTargetAtTime(c.buf || (c.video && F.roteiro.microfone) ? n * .55 : n, Math.max(0, c.ini - .05), n ? .08 : .25); if (c.buf) mus.gain.setTargetAtTime(n, c.ini + c.dur - .2, .15); }
    mus.gain.setTargetAtTime(0.0001, Math.max(0, F.total - .7), .2);
    const arq = await fetch('/projeto/' + nome);
    if (/\.(mp3|wav)$/.test(nome)) { if (!arq.ok) throw Error('Musica nao encontrada: ' + nome); const s = ac.createBufferSource(); s.buffer = await ac.decodeAudioData(await arq.arrayBuffer()); s.loop = true; s.connect(mus); s.start(); }
    else { const m = CLIMAS[nome]; if (!m) throw Error(`Musica "${nome}" nao existe. Opcoes: ${Object.keys(CLIMAS).join(', ')}, nenhuma ou um arquivo .mp3/.wav`);
      const b = 60 / m.bpm; for (let k = 0, t = 0; t < F.total; k++, t = k * b / 2) { const a = m.ac[Math.floor(k / 8) % 4], r = k % 8;
        if (r === 0) a.forEach(n => toca(ac, mus, { f: nota(n - 12), t, d: b * 4, v: .13, tipo: 'triangle', at: .15 }));
        toca(ac, mus, { f: nota(a[[0, 1, 2, 1, 0, 2, 1, 2][r]] + 12), t, d: .32, v: .17, tipo: 'triangle' });
        if (r % 4 === 0) { toca(ac, mus, { f: nota(a[0] - 24), t, d: .45, v: .4 }); toca(ac, mus, { f: 120, f2: 45, t, d: .16, v: .4 }); }
        if (r % 2) ruido(ac, mus, { t, d: .04, v: .09, f: 7000, tipo: 'highpass', at: .001 }); } }
  }
  return ac.startRendering();
}
