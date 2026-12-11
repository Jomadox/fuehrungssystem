// Test-Hülle für Playwright: keine Bildschirmfotos (Regel: keine PNGs), Seitenfehler setzen Exit-Code 1
const pw = require('playwright'); const L = pw.chromium.launch.bind(pw.chromium); let done = false;
const watch = p => p.on('pageerror', e => { process.exitCode = 1; console.error('SEITENFEHLER', e.message); });
pw.chromium.launch = async o => {
  const b = await L(o);
  if (!done) { const p = await b.newPage(); const no = async () => Buffer.alloc(0);
    const P = Object.getPrototypeOf(p), ck = P.click; // Handy: Reiter liegen im Menü ☰ – vor dem Klick auf einen Reiter das Menü öffnen
    P.click = async function (sel, o) { if (typeof sel === 'string' && sel.includes('#fk-ftabs') && sel.includes('data-ft') && await this.evaluate(() => { const F = document.getElementById('fk-ftabs'); return !!F && F.classList.contains('mn') && !F.classList.contains('open'); })) await ck.call(this, '#fk-ftabs .ft-mn'); return ck.call(this, sel, o); };
    const E = Object.getPrototypeOf(await p.$('html')), ec = E.click; // dasselbe für Element-Klicks
    E.click = async function (o) { if (await this.evaluate(e => { const F = document.getElementById('fk-ftabs'); return !!F && F.contains(e) && !e.classList.contains('ft-mn') && F.classList.contains('mn') && !F.classList.contains('open'); })) await ck.call(await this.ownerFrame().then(f => f.page()), '#fk-ftabs .ft-mn'); return ec.call(this, o); };
    Object.getPrototypeOf(p).screenshot = no; Object.getPrototypeOf(p.locator('x')).screenshot = no; await p.close(); done = true; }
  const nc = b.newContext.bind(b); b.newContext = async o2 => { const c = await nc(o2); c.on('page', watch); return c; };
  const np = b.newPage.bind(b); b.newPage = async o2 => { const p = await np(o2); watch(p); return p; };
  return b;
};
module.exports = pw;
