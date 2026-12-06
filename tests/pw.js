// Test-Hülle für Playwright: keine Bildschirmfotos (Regel: keine PNGs), Seitenfehler setzen Exit-Code 1
const pw = require('playwright'); const L = pw.chromium.launch.bind(pw.chromium); let done = false;
const watch = p => p.on('pageerror', e => { process.exitCode = 1; console.error('SEITENFEHLER', e.message); });
pw.chromium.launch = async o => {
  const b = await L(o);
  if (!done) { const p = await b.newPage(); const no = async () => Buffer.alloc(0);
    Object.getPrototypeOf(p).screenshot = no; Object.getPrototypeOf(p.locator('x')).screenshot = no; await p.close(); done = true; }
  const nc = b.newContext.bind(b); b.newContext = async o2 => { const c = await nc(o2); c.on('page', watch); return c; };
  const np = b.newPage.bind(b); b.newPage = async o2 => { const p = await np(o2); watch(p); return p; };
  return b;
};
module.exports = pw;
