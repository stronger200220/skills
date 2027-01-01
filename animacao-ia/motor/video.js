// Leitura de gravacoes MP4/MOV (H.264, HEVC, AV1 + AAC/Opus, varias faixas de audio) por faixas de bytes: arquivos grandes nao entram inteiros na memoria.
const espera = ms => new Promise(r => setTimeout(r, ms)), hex = (n, k = 2) => n.toString(16).padStart(k, '0');
export class Fonte {
  static async abrir(nome) {
    const f = new Fonte(); f.nome = nome; f.url = '/fonte/' + encodeURIComponent(nome); const r = await fetch(f.url, { headers: { range: 'bytes=0-15' } });
    if (!r.ok) throw Error(`Fonte "${nome}" nao encontrada. Confira "fontes" no roteiro.json.`); f.tam = +r.headers.get('content-range').split('/')[1];
    let p = 0, moov, frag = false; while (p + 8 <= f.tam) { const b = await f.ler(p, Math.min(p + 16, f.tam)), d = new DataView(b.buffer), t = String.fromCharCode(...b.subarray(4, 8)); let n = d.getUint32(0); if (p === 0 && !['ftyp', 'moov', 'mdat', 'wide', 'free', 'skip'].includes(t)) throw Error(`"${nome}" nao e MP4/MOV. No OBS use Arquivo > Converter gravacoes (Remux) para MP4.`); if (n === 1) n = Number(d.getBigUint64(8)); if (n === 0) n = f.tam - p; if (n < 8) break; if (t === 'moov') moov = await f.ler(p, p + n); if (t === 'moof') { frag = true; break; } p += n; }
    if (!moov || frag) throw Error(`"${nome}" esta fragmentado ou incompleto. No OBS use Arquivo > Converter gravacoes (Remux) para MP4.`); f._moov(moov); if (!f.video && !f.audios.length) throw Error(`"${nome}" nao tem faixa legivel.`); return f;
  }
  async ler(a, b) { const r = await fetch(this.url, { headers: { range: `bytes=${a}-${b - 1}` } }); return new Uint8Array(await r.arrayBuffer()); }
  _moov(m) {
    const V = new DataView(m.buffer, m.byteOffset, m.length), u = p => V.getUint32(p), filhos = (a, b) => { const o = []; while (a + 8 <= b) { let n = u(a), h = 8; if (n === 1) { n = Number(V.getBigUint64(a + 8)); h = 16; } if (n < 8) break; o.push({ t: String.fromCharCode(...m.subarray(a + 4, a + 8)), a: a + h, b: a + n }); a += n; } return o; };
    const um = (c, ...cam) => { for (const t of cam) { c = c && filhos(c.a, c.b).find(x => x.t === t); } return c; }; const raiz = { a: 8, b: m.length }, mvhd = um(raiz, 'mvhd'), mvTs = u(mvhd.a + (m[mvhd.a] ? 20 : 12)); this.audios = [];
    for (const tk of filhos(raiz.a, raiz.b).filter(x => x.t === 'trak')) {
      const tipo = um(tk, 'mdia', 'hdlr'), h = String.fromCharCode(...m.subarray(tipo.a + 8, tipo.a + 12)); if (h !== 'vide' && h !== 'soun') continue; const md = um(tk, 'mdia', 'mdhd'), ts = u(md.a + (m[md.a] ? 20 : 12)), st = um(tk, 'mdia', 'minf', 'stbl'), S = Object.fromEntries(filhos(st.a, st.b).map(x => [x.t, x]));
      let desl = 0; const el = um(tk, 'edts', 'elst'); if (el) { const v1 = m[el.a]; let q = el.a + 8; for (let i = 0; i < u(el.a + 4); i++) { const d = v1 ? Number(V.getBigUint64(q)) : u(q), mt = v1 ? Number(V.getBigInt64(q + 8)) : V.getInt32(q + 4); if (mt === -1) desl += d / mvTs; else { desl -= mt / ts; break; } q += v1 ? 20 : 12; } }
      const cfg = this._codec(m, V, S.stsd, h, filhos); if (!cfg) continue;
      const fixo = u(S.stsz.a + 4), n = u(S.stsz.a + 8), tam = new Uint32Array(n), pos = new Float64Array(n), dts = new Float64Array(n), cts = new Float64Array(n); for (let i = 0; i < n; i++) tam[i] = fixo || u(S.stsz.a + 12 + i * 4);
      { let i = 0, t = 0; for (let e = 0; e < u(S.stts.a + 4); e++) { const c = u(S.stts.a + 8 + e * 8), d = u(S.stts.a + 12 + e * 8); for (let k = 0; k < c && i < n; k++) { dts[i++] = t; t += d; } } } cts.set(dts); if (S.ctts) { let i = 0; for (let e = 0; e < u(S.ctts.a + 4); e++) { const c = u(S.ctts.a + 8 + e * 8), o = V.getInt32(S.ctts.a + 12 + e * 8); for (let k = 0; k < c && i < n; k++) cts[i++] += o; } }
      for (let i = 0; i < n; i++) cts[i] = cts[i] / ts + desl;
      { const co = S.co64 || S.stco, big = !!S.co64, nc = u(co.a + 4), ne = u(S.stsc.a + 4); let i = 0, e = 0; for (let c = 0; c < nc && i < n; c++) { while (e + 1 < ne && u(S.stsc.a + 8 + (e + 1) * 12) <= c + 1) e++; let p = big ? Number(V.getBigUint64(co.a + 8 + c * 8)) : u(co.a + 8 + c * 4); for (let k = 0, q = u(S.stsc.a + 12 + e * 12); k < q && i < n; k++) { pos[i] = p; p += tam[i++]; } } }
      const T = { cfg, n, tam, pos, cts, ts }; if (h === 'soun') { this.audios.push(T); continue; } if (this.video) continue;
      T.chave = new Uint8Array(n).fill(S.stss ? 0 : 1); if (S.stss) for (let i = 0; i < u(S.stss.a + 4); i++) T.chave[u(S.stss.a + 8 + i * 4) - 1] = 1; T.ordem = Uint32Array.from({ length: n }, (_, i) => i).sort((a, b) => cts[a] - cts[b]); T.fim = cts[T.ordem[n - 1]] + 1 / 30; this.video = T;
    }
    const dA = this.audios.map(a => a.cts[a.n - 1] || 0); this.dur = this.video ? this.video.fim : Math.max(...dA);
  }
  _codec(m, V, sd, h, filhos) {
    const e = filhos(sd.a + 8, sd.b)[0]; if (!e) return null; if (h === 'vide') { const cx = Object.fromEntries(filhos(e.a + 78, e.b).map(x => [x.t, m.slice(x.a, x.b)])), base = { codedWidth: V.getUint16(e.a + 24), codedHeight: V.getUint16(e.a + 26) };
      if (cx.avcC) return { ...base, codec: 'avc1.' + hex(cx.avcC[1]) + hex(cx.avcC[2]) + hex(cx.avcC[3]), description: cx.avcC };
      if (cx.hvcC) { const c = cx.hvcC; let q = (c[2] << 24 | c[3] << 16 | c[4] << 8 | c[5]) >>> 0, r = 0; for (let i = 0; i < 32; i++) { r = (r << 1 | q & 1) >>> 0; q >>>= 1; } let k = [...c.subarray(6, 12)]; while (k.length && !k.at(-1)) k.pop(); return { ...base, codec: `hvc1.${['', 'A', 'B', 'C'][c[1] >> 6]}${c[1] & 31}.${r.toString(16)}.${c[1] & 32 ? 'H' : 'L'}${c[12]}${k.map(x => '.' + x.toString(16)).join('')}`, description: c }; }
      if (cx.av1C) { const c = cx.av1C; return { ...base, codec: `av01.${c[1] >> 5}.${String(c[1] & 31).padStart(2, '0')}${c[2] >> 7 ? 'H' : 'M'}.${c[2] & 64 ? (c[2] & 32 ? '12' : '10') : '08'}` }; } throw Error(`Video "${this.nome}" usa codec nao suportado (${e.t}). Grave em H.264.`); }
    const ver = V.getUint16(e.a + 8), ini = e.a + 28 + (ver === 1 ? 16 : 0), cx = filhos(ini, e.b), canais = V.getUint16(e.a + 16), taxa = V.getUint32(e.a + 24) >>> 16; if (e.t === 'Opus') return { codec: 'opus', sampleRate: 48000, numberOfChannels: canais };
    const es = cx.find(x => x.t === 'esds'); if (!es) return null; let p = es.a + 4, asc; const len = () => { let n = 0, b; do { b = m[p++]; n = n << 7 | b & 127; } while (b & 128); return n; };
    while (p < es.b) { const t = m[p++], n = len(); if (t === 3) { const fl = m[p + 2]; p += 3 + (fl & 128 ? 2 : 0) + (fl & 64 ? 1 + m[p + 3] : 0) + (fl & 32 ? 2 : 0); } else if (t === 4) p += 13; else if (t === 5) { asc = m.slice(p, p + n); break; } else p += n; } if (!asc) return null;
    const ix = (asc[0] & 7) << 1 | asc[1] >> 7, sr = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000][ix] || taxa; return { codec: 'mp4a.40.' + (asc[0] >> 3), sampleRate: sr, numberOfChannels: (asc[1] >> 3 & 15) || canais, description: asc };
  }
  // decodifica [de, ate) da faixa e entrega cada bloco em cb(t, canais[], taxa)
  async ouvir(faixa, de, ate, cb) {
    const A = this.audios[faixa]; if (!A) throw Error(`"${this.nome}" tem ${this.audios.length} faixa(s) de audio; pediu a ${faixa}.`); let a = 0, z = A.n, erro; { let l = 0, r = A.n; while (l < r) { const k = l + r >> 1; A.cts[k] < de ? l = k + 1 : r = k; } a = Math.max(0, l - 3); l = a; r = A.n; while (l < r) { const k = l + r >> 1; A.cts[k] < ate ? l = k + 1 : r = k; } z = l; }
    const dec = new AudioDecoder({ error: e => erro = e, output: d => { const c = []; for (let i = 0; i < d.numberOfChannels; i++) { const x = new Float32Array(d.numberOfFrames); d.copyTo(x, { planeIndex: i, format: 'f32-planar' }); c.push(x); } cb(d.timestamp / 1e6, c, d.sampleRate); d.close(); } }); dec.configure(A.cfg);
    const runs = []; for (let i = a; i < z; i++) { const r = runs.at(-1); if (r && r.b === A.pos[i] && r.b - r.a < 1 << 20) { r.b += A.tam[i]; r.z = i + 1; } else runs.push({ a: A.pos[i], b: A.pos[i] + A.tam[i], i, z: i + 1 }); }
    for (let k = 0; k < runs.length; k += 8) { const L = runs.slice(k, k + 8), D = await Promise.all(L.map(r => this.ler(r.a, r.b))); L.forEach((r, j) => { for (let i = r.i; i < r.z; i++) dec.decode(new EncodedAudioChunk({ type: 'key', timestamp: Math.round(A.cts[i] * 1e6), data: D[j].subarray(A.pos[i] - r.a, A.pos[i] - r.a + A.tam[i]) })); }); while (dec.decodeQueueSize > 200) await espera(2); if (erro) throw erro; }
    await dec.flush(); dec.close(); if (erro) throw erro;
  }
  async trecho(ac, faixa, de, ate) { let b, C; const A = this.audios[faixa]; await this.ouvir(faixa, de, ate, (t, c, sr) => { if (!b) { b = ac.createBuffer(Math.min(2, c.length), Math.max(1, Math.ceil((ate - de) * sr)), sr); C = [...Array(b.numberOfChannels).keys()].map(i => b.getChannelData(i)); } const o = Math.round((t - de) * b.sampleRate); C.forEach((x, i) => { const s = c[i], ini = Math.max(0, -o), n = Math.min(s.length, x.length - o); if (n > ini) x.set(s.subarray(ini, n), o + ini); }); }); return b || ac.createBuffer(1, 1, A?.cfg.sampleRate || 48000); }
  async volumes(faixa, passo = .02, de = 0, ate = this.dur) { const n = Math.ceil((ate - de) / passo) + 1, s = new Float64Array(n), q = new Float64Array(n); await this.ouvir(faixa, de, ate, (t, c, sr) => { const x = c[0]; for (let i = 0; i < x.length; i += 2) { const k = Math.floor((t + i / sr - de) / passo); if (k >= 0 && k < n) { s[k] += x[i] * x[i]; q[k]++; } } }); return Float32Array.from(s, (v, i) => q[i] ? Math.sqrt(v / q[i]) : 0); }
}
// Leitor sequencial: pedir tempos crescentes e barato; voltar no tempo reposiciona no quadro-chave.
export class Leitor {
  constructor(f) { if (!f.video) throw Error(`"${f.nome}" nao tem video.`); this.f = f; this.V = f.video; this.saidas = []; this.prox = 0; this.ult = Infinity; this.bl = { a: 0, d: new Uint8Array(0) }; }
  _zera(k) { this.saidas.forEach(q => q.close()); this.saidas = []; if (this.dec && this.dec.state !== 'closed') this.dec.close(); this.dec = new VideoDecoder({ error: e => this.erro = e, output: q => { this.saidas.push(q); this.saidas.sort((a, b) => a.timestamp - b.timestamp); } }); this.dec.configure({ ...this.V.cfg, optimizeForLatency: true }); this.prox = k; this.esvaziou = false; }
  async _amostra(i) { const V = this.V, a = V.pos[i], b = a + V.tam[i], B = this.bl; if (a < B.a || b > B.a + B.d.length) this.bl = { a, d: await this.f.ler(a, Math.min(this.f.tam, Math.max(b, a + (1 << 21)))) }; return this.bl.d.subarray(a - this.bl.a, b - this.bl.a); }
  async em(t) {
    const V = this.V; let l = 0, r = V.n - 1; while (l < r) { const k = l + r + 1 >> 1; V.cts[V.ordem[k]] <= t + 1e-4 ? l = k : r = k - 1; } const s = V.ordem[l], alvo = Math.round(V.cts[s] * 1e6); if (this.atual?.timestamp === alvo && this.atual.format) return this.atual;
    let k = s; while (k > 0 && !V.chave[k]) k--; if (!this.dec || alvo < this.ult || k > this.prox + 4) { this._zera(k); this.atual = null; }
    const lim = performance.now() + 20000; for (;;) {
      if (this.erro) throw Error(`Falha ao decodificar "${this.f.nome}" (${V.cfg.codec}): ${this.erro.message}`); while (this.saidas.length && this.saidas[0].timestamp < alvo) this.saidas.shift().close();
      if (this.saidas.length) { const q = this.saidas.shift(); this.atual?.close(); this.atual = q; this.ult = alvo; return q; }
      if (this.prox < V.n && this.dec.decodeQueueSize < 6) { const i = this.prox++; this.dec.decode(new EncodedVideoChunk({ type: V.chave[i] ? 'key' : 'delta', timestamp: Math.round(V.cts[i] * 1e6), data: await this._amostra(i) })); if (this.dec.decodeQueueSize >= 3) await espera(0); }
      else if (this.prox >= V.n && !this.esvaziou) { this.esvaziou = true; await this.dec.flush(); if (!this.saidas.length) return this.atual; } else await espera(1);
      if (performance.now() > lim) throw Error(`"${this.f.nome}" demorou demais para decodificar em ${t.toFixed(2)}s.`);
    }
  }
}
// atraso entre duas gravacoes do mesmo momento, pela correlacao do volume. tempo_b = tempo_a + atraso
export function correlacionar(a, b, passo, max = 60) {
  const pr = v => { const o = new Float32Array(v.length); let m = 0; for (let i = 1; i < v.length; i++) { o[i] = Math.max(0, Math.log(v[i] + 1e-3) - Math.log(v[i - 1] + 1e-3)); m += o[i]; } m /= v.length; return o.map(x => x - m); }, A = pr(a), B = pr(b), L = Math.round(max / passo), R = []; let best = [-1, 0];
  for (let d = -L; d <= L; d++) { let s = 0, na = 0, nb = 0; for (let i = Math.max(0, -d), e = Math.min(A.length, B.length - d); i < e; i++) { s += A[i] * B[i + d]; na += A[i] ** 2; nb += B[i + d] ** 2; } const minimo = Math.min(A.length, B.length) * .4, n = Math.min(A.length, B.length - d) - Math.max(0, -d); const c = n < minimo ? 0 : s / Math.sqrt(na * nb || 1); R.push([d, c]); if (c > best[0]) best = [c, d]; }
  const seg = R.filter(([d]) => Math.abs(d - best[1]) > .3 / passo).reduce((m, x) => Math.max(m, x[1]), 0); return { atraso: best[1] * passo, confianca: best[0], segundo: seg };
}
