// Browser smoke test for the packaged main site. CDN assets are intercepted so
// both the successful path and individual failures are deterministic and local.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');

const output = path.resolve(process.argv[2] || '');
const chromePath = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };

async function main() {
  assert.ok(fs.existsSync(path.join(output, 'index.html')), 'Pass the extracted hybrid package directory.');
  assert.ok(fs.existsSync(chromePath), 'Chrome not found; set CHROME_PATH.');
  const files = fs.readdirSync(path.join(output, 'assets'));
  const entry = files.find((f) => /^main-.*\.js$/.test(f));
  const dependency = files.find((f) => /^index-.*\.js$/.test(f));
  const css = files.find((f) => /^index-.*\.css$/.test(f));
  const lazy = files.find((f) => /^hyalite-.*\.js$/.test(f) && fs.statSync(path.join(output, 'assets', f)).size < 25000);
  assert.ok(entry && dependency && css && lazy, 'Missing expected assets.');

  const server = http.createServer((req, res) => {
    const pathname = new URL(req.url, 'http://localhost').pathname;
    const file = pathname === '/' ? path.join(output, 'index.html') : path.join(output, pathname.slice(1));
    if (!file.startsWith(output + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      res.writeHead(404).end(); return;
    }
    res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'aurora-hybrid-test-'));
  const chrome = spawn(chromePath, ['--headless=new', '--disable-gpu', '--no-first-run', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
  let ws;
  try {
    const portFile = path.join(profile, 'DevToolsActivePort');
    for (let i = 0; i < 150 && !fs.existsSync(portFile); i++) await sleep(100);
    assert.ok(fs.existsSync(portFile), 'Chrome failed to start.');
    const debugPort = fs.readFileSync(portFile, 'utf8').split('\n')[0];
    const targets = await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json();
    ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
    await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
    let seq = 0;
    const pending = new Map();
    let blocked = null;
    let requests = [];
    const send = (method, params = {}) => new Promise((resolve, reject) => {
      const id = ++seq; pending.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params }));
    });
    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id) {
        const p = pending.get(msg.id); pending.delete(msg.id);
        return msg.error ? p.reject(new Error(msg.error.message)) : p.resolve(msg.result);
      }
      if (msg.method === 'Network.requestWillBeSent') requests.push(msg.params.request.url);
      if (msg.method !== 'Fetch.requestPaused') return;
      const { requestId, request } = msg.params;
      const url = new URL(request.url);
      if (blocked === '404' && url.pathname.endsWith('/' + entry)) {
        void send('Fetch.fulfillRequest', { requestId, responseCode: 404, responseHeaders: [{ name: 'Access-Control-Allow-Origin', value: '*' }] }); return;
      }
      if (blocked === '*' || url.pathname.endsWith('/' + blocked)) {
        void send('Fetch.failRequest', { requestId, errorReason: 'Failed' }); return;
      }
      const file = path.join(output, 'assets', path.basename(url.pathname));
      if (!fs.existsSync(file)) { void send('Fetch.failRequest', { requestId, errorReason: 'Failed' }); return; }
      void send('Fetch.fulfillRequest', { requestId, responseCode: 200, responseHeaders: [
        { name: 'Content-Type', value: mime[path.extname(file)] || 'application/octet-stream' },
        { name: 'Access-Control-Allow-Origin', value: '*' },
      ], body: fs.readFileSync(file).toString('base64') });
    };
    const evaluate = async (expression) => {
      const result = await send('Runtime.evaluate', { expression, returnByValue: true });
      if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
      return result.result.value;
    };
    await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
    await send('Network.setCacheDisabled', { cacheDisabled: true });
    await send('Fetch.enable', { patterns: [{ urlPattern: 'https://cdn.aurora-racing.com/assets/*', requestStage: 'Request' }] });
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    for (const [name, fail] of [['cdn-ok', null], ['entry-failure', entry], ['entry-404', '404'], ['dependency-failure', dependency], ['css-failure', css], ['lazy-failure', lazy], ['cdn-assets-down', '*']]) {
      blocked = fail; requests = [];
      await send('Page.navigate', { url: `http://127.0.0.1:${port}/?glass=force&test=${name}` });
      let result;
      for (let i = 0; i < 160; i++) {
        result = await evaluate(`({test:new URLSearchParams(location.search).get('test'), ready:!!document.querySelector('#partners'), glass:!!window.Hyalite, styles:[...document.querySelectorAll('link[rel=stylesheet]')].filter(x=>x.href.includes('/assets/')).map(x=>({href:x.href,loaded:!!x.sheet}))})`);
        if (result.test === name && result.ready && result.glass && result.styles.length === 2 && result.styles.every((s) => s.loaded)) break;
        await sleep(100);
      }
      assert.equal(result.test, name, `${name}: navigation did not finish`);
      assert.ok(result.ready, `${name}: page did not render`);
      assert.ok(result.glass, `${name}: lazy module did not load`);
      assert.equal(result.styles.length, 2);
      assert.ok(result.styles.every((s) => s.loaded), `${name}: CSS did not load`);
      const localEntry = requests.some((u) => u === `http://127.0.0.1:${port}/assets/${entry}`);
      assert.equal(localEntry, [entry, '404', dependency, '*'].includes(fail), `${name}: incorrect entry fallback`);
      assert.ok(requests.some((u) => u === `https://cdn.aurora-racing.com/assets/${entry}`), `${name}: CDN entry not attempted`);
      if (fail === css || fail === '*') assert.ok(result.styles.some((s) => s.href.startsWith(`http://127.0.0.1:${port}/assets/`)), `${name}: local CSS not used`);
      if (fail === lazy) assert.ok(requests.some((u) => u.startsWith(`http://127.0.0.1:${port}/assets/hyalite-`)), `${name}: lazy local fallback not used; requests=${JSON.stringify(requests.filter((u) => u.includes('hyalite')))}`);
      console.log(`${name}: passed`);
    }
  } finally {
    if (ws) ws.close();
    chrome.kill();
    server.close();
  }
}
main().catch((error) => { console.error(error); process.exitCode = 1; });