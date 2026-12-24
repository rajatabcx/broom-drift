// Drives headless Chrome over CDP, no packages needed (Node 22+).
//   node tools/shoot.mjs --stills 6 --out out/block        node tools/shoot.mjs --at 0,2.5 --out out/look1
//   node tools/shoot.mjs --frames --out out/frames         node tools/shoot.mjs --probe out/probe.json --repeat 2.37
// Options: --scale 0.5  --sub 16  --query grey  --fps 60  --from 0 --to 10
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
import { spawn, execFileSync } from 'node:child_process'; import crypto from 'node:crypto';
const root = path.resolve(new URL('..', import.meta.url).pathname);
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); if (i < 0) return d; const v = process.argv[i + 1]; return v === undefined || v.startsWith('--') ? true : v; };
const out = path.resolve(root, String(arg('out', 'out/shot'))); fs.mkdirSync(out, { recursive: true });
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png' };
const server = http.createServer((q, r) => {
  const u = new URL(q.url, 'http://x');
  if (q.method === 'POST' && u.pathname === '/__save') {
    const chunks = []; q.on('data', c => chunks.push(c)); q.on('end', () => { fs.writeFileSync(path.join(out, path.basename(u.searchParams.get('n'))), Buffer.concat(chunks)); r.end('ok'); }); return;
  }
  const f = path.join(root, decodeURIComponent(u.pathname));
  if (!f.startsWith(root + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': mime[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(f).pipe(r);
});
await new Promise(r => server.listen(0, '127.0.0.1', r)); const port = server.address().port;
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'shoot-'));
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--use-angle=metal', '--remote-debugging-port=0', '--no-first-run', '--disable-background-timer-throttling', '--user-data-dir=' + prof, 'about:blank'], { stdio: 'ignore' });
const quit = async code => { chrome.kill(); server.close(); await new Promise(r => setTimeout(r, 300)); fs.rmSync(prof, { recursive: true, force: true }); process.exit(code); };
let dev; for (let i = 0; i < 100 && !dev; i++) { await new Promise(r => setTimeout(r, 100)); try { dev = fs.readFileSync(path.join(prof, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch {} }
const tab = (await (await fetch(`http://127.0.0.1:${dev}/json`)).json()).find(t => t.type === 'page');
const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const wait = new Map();
ws.onmessage = m => { const d = JSON.parse(m.data);
  if (d.id) { wait.get(d.id)?.(d); wait.delete(d.id); }
  else if (d.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(d.params.type)) console.log('[page]', d.params.args.map(a => a.value ?? a.description).join(' ').slice(0, 1800));
  else if (d.method === 'Runtime.exceptionThrown') console.log('[page error]', d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); };
const cdp = (method, params = {}) => new Promise(r => { wait.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const ev = async e => { const d = await cdp('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (d.result?.exceptionDetails) throw new Error(d.result.exceptionDetails.exception?.description || 'eval failed'); return d.result.result.value; };
try {
  await cdp('Runtime.enable'); await cdp('Page.enable');
  const qs = ['capture', 'scale=' + arg('scale', 1), 'sub=' + arg('sub', 16), arg('query', '')].filter(x => x && x !== true).join('&');
  await cdp('Page.navigate', { url: `http://127.0.0.1:${port}/index.html?${qs}` });
  for (let i = 0; ; i++) { if (await ev('!!window.studio').catch(() => false)) break; if (i > 150) throw new Error('window.studio never appeared'); await new Promise(r => setTimeout(r, 100)); }
  await ev('studio.ready.then(()=>1)');
  const S = await ev('({w:studio.width,h:studio.height,fps:studio.fps,d:studio.duration})');
  const snap = (t, n) => ev(`(async()=>{await studio.seek(${t});const c=document.querySelector('canvas');const b=await new Promise(r=>c.toBlob(r,'image/png'));await fetch('/__save?n=${n}',{method:'POST',body:b});return 1})()`);
  const t0 = Date.now(); let n = 0;
  if (arg('repeat')) { const t = +arg('repeat'); const h = []; for (const k of ['a', 'b']) { await ev(`studio.seek(${k === 'a' ? 0.4 : 7.7})`); await snap(t, `repeat_${k}.png`); h.push(crypto.createHash('sha256').update(fs.readFileSync(path.join(out, `repeat_${k}.png`))).digest('hex')); } console.log('repeat', t, h[0] === h[1] ? 'IDENTICAL' : 'DIFFERENT'); }
  if (arg('probe')) { const fps = +arg('fps', S.fps); const data = await ev(`(()=>{const o=[];for(let i=0;i<=${S.d * fps};i++)o.push({t:i/${fps},...studio.probe(i/${fps})});return {fps:${fps},hits:studio.hits,contacts:studio.contacts,frames:o}})()`); fs.writeFileSync(path.resolve(root, arg('probe')), JSON.stringify(data)); console.log('probe', data.frames.length); }
  let times = null;
  if (arg('at')) times = String(arg('at')).split(',').map(Number);
  else if (arg('stills')) { const k = +arg('stills'); times = Array.from({ length: k }, (_, i) => +(i * (S.d - 0.05) / (k - 1)).toFixed(3)); }
  if (times) {
    const files = []; for (const t of times) { const f = `t_${t.toFixed(2).padStart(6, '0')}.png`; await snap(t, f); files.push(path.join(out, f)); n++; }
    if (files.length > 1) { const cols = files.length > 4 ? 3 : 2; const inp = files.flatMap(f => ['-i', f]);
      const lay = files.map((_, i) => `[${i}]scale=900:-2,setpts=PTS-STARTPTS[v${i}]`).join(';'); const rows = Math.ceil(files.length / cols);
      const h = Math.round(900 * S.h / S.w / 2) * 2; const pos = files.map((_, i) => `${(i % cols) * 900}_${Math.floor(i / cols) * h}`).join('|');
      execFileSync('ffmpeg', ['-nostdin', '-y', '-loglevel', 'error', ...inp, '-filter_complex', `${lay};${files.map((_, i) => `[v${i}]`).join('')}xstack=inputs=${files.length}:layout=${pos}:fill=black`, '-frames:v', '1', path.join(out, 'sheet.png')]); }
  }
  if (arg('frames')) { const fps = +arg('fps', S.fps), a = Math.round(+arg('from', 0) * fps), b = Math.round(+arg('to', S.d) * fps);
    for (let i = a; i < b; i++) { const f = `f_${String(i).padStart(5, '0')}.png`; if (fs.existsSync(path.join(out, f))) continue; await snap(i / fps, f); n++; if (n % 60 === 0) console.log(`${i + 1}/${b}  ${((Date.now() - t0) / n).toFixed(0)} ms/frame`); } }
  if (n) console.log(`${n} images, ${((Date.now() - t0) / n / 1000).toFixed(2)} s each -> ${path.relative(root, out)}`);
  await quit(0);
} catch (e) { console.log('FAILED', e.message); await quit(1); }
