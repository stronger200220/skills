// Renderiza um projeto usando o Chrome/Edge instalado. Sem npm, sem ffmpeg.
//   node render.mjs <projeto>                    -> saida/video.mp4 + saida/capa.png
//   node render.mjs <projeto> --quadros 1,4.5,9  -> saida/quadros/*.png
//   node render.mjs <projeto> --folha 12         -> saida/folha.png (12 quadros lado a lado)
//   node render.mjs <projeto> --analisar jogo [--faixa 1] [--minimo 0.7] [--limiar 0.01] [--de 60 --ate 90] [--folha 24]
//   node render.mjs <projeto> --sincronizar jogo:1,cam:0   -> atraso entre gravacoes (fonte:faixa)
//   node render.mjs <projeto> --tempos           -> inicio de cada cena e palavra
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const args = process.argv.slice(2), proj = path.resolve(args[0] || '.');
const val = n => { const i = args.indexOf(n); return i < 0 ? null : args[i + 1]; };
const motor = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'motor');
if (!fs.existsSync(path.join(proj, 'roteiro.json'))) { console.error('Falta roteiro.json em ' + proj); process.exit(2); }
const saida = path.join(proj, 'saida'); fs.mkdirSync(saida, { recursive: true });
const nav = [process.env.NAVEGADOR,
  'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'
].find(p => p && fs.existsSync(p));
if (!nav) { console.error('Chrome ou Edge nao encontrado. Defina a variavel NAVEGADOR.'); process.exit(3); }
const tipos = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
const fontes = JSON.parse(fs.readFileSync(path.join(proj, 'roteiro.json'), 'utf8')).fontes || {};
const modo = val('--analisar') ? 'analisar' : val('--sincronizar') ? 'sincronizar' : args.includes('--tempos') ? 'tempos' : val('--folha') ? 'folha' : val('--quadros') ? 'quadros' : 'video';
const opcoes = { modo, analisar: val('--analisar'), sincronizar: val('--sincronizar'), faixa: +(val('--faixa') || 0), minimo: +(val('--minimo') || .7), limiar: +(val('--limiar') || 0), de: +(val('--de') || 0), ate: +(val('--ate') || 0), folha: +(val('--folha') || 0), quadros: (val('--quadros') || '').split(',').filter(Boolean).map(Number) };
let filho, perfil, ultimo = Date.now();
const fim = cod => {
  try { filho?.kill(); } catch {}
  srv.close(); setTimeout(() => { try { fs.rmSync(perfil, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {} process.exit(cod); }, 600);
};
const dentro = (base, rel) => { const p = path.resolve(base, rel); return p === base || p.startsWith(base + path.sep) ? p : null; };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(new URL(q.url, 'http://x').pathname); ultimo = Date.now();
  if (q.method === 'POST') {
    const b = []; q.on('data', d => b.push(d)); q.on('end', () => {
      const corpo = Buffer.concat(b); r.end('ok');
      if (u === '/log') console.log(corpo.toString());
      else if (u === '/erro') { console.error('ERRO: ' + corpo); fim(1); }
      else if (u === '/fim') fim(0);
      else if (u.startsWith('/saida/')) {
        const f = dentro(saida, u.slice(7)); if (!f) return;
        fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, corpo);
        console.log(`salvo: ${f} (${(corpo.length / 1048576).toFixed(2)} MB)`);
      }
    }); return;
  }
  if (u === '/opcoes') { r.setHeader('content-type', 'application/json'); return r.end(JSON.stringify(opcoes)); }
  if (u.startsWith('/fonte/')) {
    const c = fontes[u.slice(7)] && path.resolve(proj, fontes[u.slice(7)]); if (!c || !fs.existsSync(c)) { r.statusCode = 404; return r.end(); }
    const n = fs.statSync(c).size, m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || ''), a = m ? +m[1] : 0, b = Math.min(n - 1, m && m[2] ? +m[2] : n - 1);
    r.writeHead(206, { 'content-type': 'application/octet-stream', 'content-range': `bytes ${a}-${b}/${n}`, 'content-length': b - a + 1, 'cache-control': 'no-store' }); return fs.createReadStream(c, { start: a, end: b }).pipe(r);
  }
  const f = u === '/' ? path.join(motor, 'pagina.html') : u.startsWith('/motor/') ? dentro(path.resolve(motor), u.slice(7)) : u.startsWith('/projeto/') ? dentro(proj, u.slice(9)) : null;
  if (!f || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.statusCode = 404; return r.end(); }
  r.setHeader('content-type', tipos[path.extname(f)] || 'application/octet-stream'); r.setHeader('cache-control', 'no-store');
  fs.createReadStream(f).pipe(r);
});
srv.listen(0, '127.0.0.1', () => {
  perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'animacao-'));
  filho = spawn(nav, ['--headless=new', `--user-data-dir=${perfil}`, '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--ignore-gpu-blocklist', '--disable-background-timer-throttling', '--window-size=800,800', `http://localhost:${srv.address().port}/`], { stdio: 'ignore' });
  filho.on('error', e => { console.error('ERRO ao abrir navegador: ' + e.message); fim(1); });
});
setInterval(() => { if (Date.now() - ultimo > 120000) { console.error('ERRO: navegador parou de responder (120 s)'); fim(7); } }, 5000).unref();
