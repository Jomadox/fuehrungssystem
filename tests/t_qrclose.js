// Rollen-/Import-Fenster lässt sich ohne Dateiwahl schliessen: ✕, Tippen daneben, Zurück, Esc
const {chromium,devices}=require('./pw');(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,m)=>{if(!c){bad++;console.error('FEHLER',m);}};
for (const [n,o] of [['pc',{viewport:{width:1400,height:850}}],['handy',devices['iPhone 13']]]){const g=await (await b.newContext(o)).newPage();
await g.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await g.waitForTimeout(800);
const open=async()=>{await g.evaluate(()=>roleDlg(true));await g.waitForTimeout(150);ok(await g.isVisible('#qr-modal'),n+' offen');};
const shut=async m=>{await g.waitForTimeout(250);ok(await g.isHidden('#qr-modal'),n+' zu nach '+m);};
await open();ok(await g.isVisible('#qr-close'),n+' ✕ sichtbar');await g.click('#qr-close');await shut('✕');
await open();await g.mouse.click(5,5);await shut('daneben');
await open();await g.goBack().catch(()=>{});await shut('zurück');
await open();await g.keyboard.press('Escape');await shut('Esc');
await open();await g.click('#qr-title');await g.waitForTimeout(200);ok(await g.isVisible('#qr-modal'),n+' Klick im Fenster schliesst nicht');await g.click('#qr-close');await shut('✕2');
ok(await g.evaluate(()=>!(history.state&&history.state.qr)),n+' Verlauf sauber');
// Import-Dateiwahl abbrechen: kein hängender Grfhr-Zustand
await open();const [fc]=await Promise.all([g.waitForEvent('filechooser'),g.click('[data-setrole="__gr"]')]);ok(await g.evaluate(()=>ui.grImport),n+' gr gesetzt');
await g.evaluate(()=>document.getElementById('file-import').dispatchEvent(new Event('cancel',{bubbles:false})));ok(await g.evaluate(()=>!ui.grImport),n+' gr zurückgesetzt');
// Vollbild bleibt offen, wenn Fenster darin per Zurück geschlossen wird
}
console.log(bad?'FEHLER '+bad:'ok');process.exitCode=bad?1:process.exitCode;await b.close()})()
