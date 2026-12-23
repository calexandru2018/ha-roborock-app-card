// Runs test.html in headless Chrome: node test/run.mjs [--pictures]. Needs Chrome or Chromium, nothing else.
import { createServer } from 'node:http'; import { readFile, mkdtemp, rm } from 'node:fs/promises'; import { spawn } from 'node:child_process'; import { tmpdir } from 'node:os'; import { join, extname, normalize } from 'node:path'; import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url)), type = { '.html': 'text/html', '.js': 'text/javascript' };
const server = createServer(async (q, s) => { try { const p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)), body = await readFile(join(root, p)); s.writeHead(200, { 'content-type': type[extname(p)] || 'application/octet-stream' }).end(body); } catch { s.writeHead(404).end(); } });
await new Promise((r) => server.listen(0, '127.0.0.1', r)); const base = `http://127.0.0.1:${server.address().port}/test/`;
async function chrome(...args) {
  const dir = await mkdtemp(join(tmpdir(), 'card-')); let out = '';
  for (const bin of [process.env.CHROME, 'google-chrome', 'chromium', 'chromium-browser'].filter(Boolean)) {
    const code = await new Promise((done) => { const p = spawn(bin, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-sandbox', '--enable-logging=stderr', `--user-data-dir=${dir}`, ...args], { timeout: 60000 }); p.stderr.on('data', (d) => { out += d; }); p.stdout.resume(); p.on('error', () => done(null)); p.on('close', done); });
    if (code !== null) break;
  }
  await rm(dir, { recursive: true, force: true, maxRetries: 5 }); return out;
}
let bad = false;
if (process.argv.includes('--pictures')) {
  const shots = { clean: ['420,900', 'do=kind:rooms,room:1,room:4'], dark: ['420,900', 'dark&do=kind:zone'], dock: ['420,560', 'do=tab:dock'], care: ['420,560', 'dark&do=tab:care'], remote: ['420,680', 'do=tab:more,remote,drive'], wide: ['1000,640', 'dark&do=kind:rooms,room:2'] };
  await Promise.all(Object.entries(shots).map(([n, [size, q]]) => chrome('--virtual-time-budget=5000', '--hide-scrollbars', `--window-size=${size}`, `--screenshot=${join(root, 'images', `${n}.png`)}`, `${base}demo.html?${q}`))); console.log('pictures written');
} else {
  const lines = [...(await chrome('--virtual-time-budget=400000', '--dump-dom', `${base}test.html`)).matchAll(/"TEST (.*?)", source/g)].map((m) => m[1]); console.log(lines.join('\n')); bad = !lines.includes('DONE') || lines.some((l) => l.startsWith('FAIL')); console.log(`${lines.filter((l) => l.startsWith('PASS')).length} passed`);
}
server.close(); process.exit(bad ? 1 : 0);
