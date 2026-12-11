// Status-Vollbild ohne Scrollen (11.12.2026): Kp = Züge nebeneinander, Zug antippen = Gruppen nebeneinander, alle Ringe im Bild
const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,t)=>{console.log((c?'ok ':'NOK ')+t);if(!c)bad++;};
for(const [w,h] of [[1400,850],[1024,768]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>{bad++;console.log('PERR',e.message)});
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('kp');D=demoData();touch();render()});await m.waitForTimeout(400);
await m.click('#fk-ftabs [data-ft="kraft"]');await m.waitForTimeout(600);
const inV=()=>m.evaluate(()=>{const R=[...document.querySelectorAll('#view svg.rg')].map(e=>e.getBoundingClientRect());return R.length&&R.every(r=>r.bottom<=innerHeight+1&&r.right<=innerWidth+1&&r.left>=0)&&document.documentElement.scrollWidth<=innerWidth+1?R.length:0});
let n=await inV();ok(n===await m.evaluate(()=>D.zuege.length),w+' Kp: alle Züge nebeneinander im Bild ('+n+')');
const z=await m.evaluate(()=>D.zuege[1].id);await m.click(`[data-zkopen="${z}"]`);await m.waitForTimeout(400);
n=await inV();ok(n===await m.evaluate(z=>D.zuege.length+D.zuege.find(x=>x.id===z).gruppen.length,z),w+' Zug offen: Züge und Gruppen im Bild ('+n+')');
const z2=await m.evaluate(()=>D.zuege[0].id);await m.click(`[data-zkopen="${z2}"]`);await m.waitForTimeout(300);ok(await m.evaluate(([a,b])=>!ui.zkOpen[a]&&ui.zkOpen[b],[z,z2]),w+' nur ein Zug offen');
await m.close();}
await b.close();if(bad){console.log('Error',bad);process.exit(1)}})();
