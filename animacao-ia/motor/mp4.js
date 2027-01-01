// Muxer MP4 minimo: uma faixa H.264 (sem B-frames) + uma faixa AAC ou Opus, com moov no inicio.
const cat = (...p) => { p = p.map(x => typeof x === 'string' ? new TextEncoder().encode(x) : x instanceof Uint8Array ? x : new Uint8Array(x)); const o = new Uint8Array(p.reduce((a, b) => a + b.length, 0)); let i = 0; for (const b of p) { o.set(b, i); i += b.length; } return o; };
const u16 = n => [n >> 8 & 255, n & 255], u32 = n => [n >>> 24, n >>> 16 & 255, n >>> 8 & 255, n & 255];
const box = (t, ...c) => { const b = cat(...c); return cat(u32(b.length + 8), t, b); };
const full = (t, v, f, ...c) => box(t, [v], u32(f).slice(1), ...c);
const lista = a => { const o = new Uint8Array(a.length * 4), d = new DataView(o.buffer); a.forEach((n, i) => d.setUint32(i * 4, n)); return o; };
const MATRIZ = [65536, 0, 0, 0, 65536, 0, 0, 0, 1073741824].flatMap(u32), z = n => new Uint8Array(n);
const desc = (tag, ...c) => { const b = cat(...c); return cat([tag, 0x80, 0x80, 0x80, b.length], b); };
export function montarMP4({ W, H, fps, video, avcC, audio, taxa, codecAudio, asc }) {
  const TV = 512, blocoA = codecAudio === 'aac' ? 1024 : 960;
  // intercala em blocos de ~1 s
  const chunks = { v: [], a: [] }, dados = []; let pos = 0, iv = 0, ia = 0;
  const poe = (lst, ini, n, k) => { chunks[k].push({ pos, n }); for (let i = ini; i < ini + n; i++) { dados.push(lst[i].data); pos += lst[i].data.length; } };
  for (let s = 1; iv < video.length || ia < audio.length; s++) {
    const nv = Math.min(video.length, s * fps) - iv; if (nv > 0) { poe(video, iv, nv, 'v'); iv += nv; }
    const na = Math.min(audio.length, Math.ceil(s * taxa / blocoA)) - ia; if (na > 0) { poe(audio, ia, na, 'a'); ia += na; }
  }
  const durV = video.length / fps, durA = audio.length * blocoA / taxa, dur = Math.round(Math.max(durV, durA) * 1000);
  const stsc = ch => { const e = []; ch.forEach((c, i) => { if (!i || c.n !== ch[i - 1].n) e.push(i + 1, c.n, 1); }); return full('stsc', 0, 0, u32(e.length / 3), lista(e)); };
  const trilha = (id, ehV, base, entrada, amostras, delta, ch) => (escala => box('trak',
    full('tkhd', 0, 3, u32(0), u32(0), u32(id), u32(0), u32(Math.round((ehV ? durV : durA) * 1000)), z(8), u16(0), u16(0), u16(ehV ? 0 : 256), u16(0), MATRIZ, u32(ehV ? W * 65536 : 0), u32(ehV ? H * 65536 : 0)),
    box('mdia', full('mdhd', 0, 0, u32(0), u32(0), u32(escala), u32(amostras.length * delta), u16(0x55c4), u16(0)),
      full('hdlr', 0, 0, u32(0), ehV ? 'vide' : 'soun', z(12), 'faixa\0'),
      box('minf', ehV ? full('vmhd', 0, 1, z(8)) : full('smhd', 0, 0, z(4)), box('dinf', full('dref', 0, 0, u32(1), full('url ', 0, 1))),
        box('stbl', full('stsd', 0, 0, u32(1), entrada), full('stts', 0, 0, u32(1), u32(amostras.length), u32(delta)),
          ...(ehV ? [(k => full('stss', 0, 0, u32(k.length), lista(k)))(amostras.flatMap((a, i) => a.key ? [i + 1] : []))] : []),
          stsc(ch), full('stsz', 0, 0, u32(0), u32(amostras.length), lista(amostras.map(a => a.data.length))),
          full('stco', 0, 0, u32(ch.length), lista(ch.map(c => c.pos + base))))))))(ehV ? fps * TV : taxa);
  const eV = box('avc1', z(6), u16(1), z(16), u16(W), u16(H), u32(0x480000), u32(0x480000), u32(0), u16(1), z(32), u16(24), u16(65535), box('avcC', avcC));
  const cabA = [z(6), u16(1), z(8), u16(2), u16(16), z(4), u32(taxa * 65536)];
  const eA = codecAudio === 'aac'
    ? box('mp4a', ...cabA, full('esds', 0, 0, desc(3, u16(2), [0], desc(4, [0x40, 0x15, 0, 0, 0], u32(192000), u32(192000), desc(5, asc)), desc(6, [2]))))
    : box('Opus', ...cabA, box('dOps', [0, 2], u16(312), u32(48000), u16(0), [0]));
  const moov = base => box('moov', full('mvhd', 0, 0, u32(0), u32(0), u32(1000), u32(dur), u32(65536), u16(256), z(10), MATRIZ, z(24), u32(3)),
    trilha(1, true, base, eV, video, TV, chunks.v), ...(audio.length ? [trilha(2, false, base, eA, audio, blocoA, chunks.a)] : []));
  const ftyp = box('ftyp', 'isom', u32(512), 'isomiso2avc1mp41');
  const base = ftyp.length + moov(0).length + 8;
  return new Blob([ftyp, moov(base), cat(u32(pos + 8), 'mdat'), ...dados], { type: 'video/mp4' });
}
