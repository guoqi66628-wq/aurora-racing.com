const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '../deploy/financial-aurora/site/assets');
const base = 'https://cdn.aurora-racing.com/financial-aurora/v1.0.0/assets/';
function files(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? files(p) : [p];
  });
}
function hash(data) { return crypto.createHash('sha256').update(data).digest('hex'); }
async function main() {
  const all = files(root);
  let next = 0;
  const failures = [];
  async function worker() {
    while (next < all.length) {
      const file = all[next++];
      const relative = path.relative(root, file).split(path.sep).map(encodeURIComponent).join('/');
      try {
        const response = await fetch(base + relative, { signal: AbortSignal.timeout(30000) });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        if (hash(Buffer.from(await response.arrayBuffer())) !== hash(fs.readFileSync(file))) throw new Error('content mismatch');
      } catch (error) { failures.push(`${relative}: ${error.message}`); }
    }
  }
  await Promise.all(Array.from({ length: 6 }, worker));
  if (failures.length) throw new Error(`${failures.length}/${all.length} CDN checks failed:\n${failures.join('\n')}`);
  console.log(`Verified ${all.length} CDN images against local SHA-256.`);
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });