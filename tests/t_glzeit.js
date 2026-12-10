// Gliederung mit Zeitraum (ein Datumsfeld, 1. Klick Anfang, 2. Klick Ende): gilt an diesen Tagen, Zeitplan zeigt je Tag die gültige Gliederung
const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,t)=>{console.log((c?'ok ':'NOK ')+t);if(!c)bad++;};
const D0=new Date(Date.now()+20*864e5),iso=n=>new Date(D0.getTime()+n*864e5).toISOString().slice(0,10);
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>{bad++;console.log('PERR',e.message)});m.on('dialog',d=>d.accept('Verschiebung'));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(t=>{setRole('bm');D=demoData();D.meta.tag=t;touch();render()},iso(0));await m.waitForTimeout(400);
await m.click('#fk-ftabs [data-ft="kraft"]');await m.waitForTimeout(500);
ok(await m.isVisible('.gl-ph .gl-dd'),w+' Datumsfeld neben der Auswahl');
ok(await m.evaluate(()=>document.querySelector('.gl-ph').getBoundingClientRect().right<=innerWidth+1&&!document.querySelector('.gl-ph input')),w+' ein Feld, passt in die Breite');
await m.click('[data-glnew]');await m.waitForTimeout(300);
const pick=async d=>{for(let i=0;i<3&&!(await m.$(`.gl-ph [data-dpd$="|${d}"]`));i++){await m.click('.gl-ph [data-dpm="1"]');await m.waitForTimeout(100);}await m.click(`.gl-ph [data-dpd$="|${d}"]`);await m.waitForTimeout(200);};
await m.click('.gl-ph .gl-dd');await m.waitForTimeout(200);ok(await m.isVisible('.gl-ph .tp-dp'),w+' Kalender offen');
await pick(iso(1));ok(await m.evaluate(d=>glCur().von===d&&!glCur().bis&&!!document.querySelector('.gl-ph .tp-dp .s'),iso(1)),w+' 1. Klick = Anfang');
await pick(iso(2));ok(await m.evaluate(()=>!document.querySelector('.gl-ph .tp-dp')),w+' 2. Klick = Ende, Kalender zu');
let r=await m.evaluate(()=>{const g=glCur();return {n:g.name,von:g.von,bis:g.bis}});ok(r.n==='Verschiebung'&&r.von===iso(1)&&r.bis===iso(2),w+' Zeitraum gesetzt '+JSON.stringify(r));
await m.evaluate(()=>{D.zuege[0].name='Z Vsch';D.zuege.pop();touch();render()});
await m.evaluate(t=>{D.meta.tag=t;render()},iso(0));
r=await m.evaluate(()=>({cur:glCur().name,z:D.zuege.map(z=>z.name).join(',')}));ok(r.cur==='Grundgliederung'&&!/Z Vsch/.test(r.z),w+' ausserhalb = Grundgliederung '+JSON.stringify(r));
const nz=await m.evaluate(()=>D.zuege.length);
if(w>900){await m.evaluate(()=>{currentTab='termine';ui.calDays=3;ui.calNoFold=true;render()});await m.waitForTimeout(400);
 const rows=await m.evaluate(()=>[...document.querySelectorAll('.calh-row .cal-col')].reduce((o,c)=>{const d=c.dataset.day;(o[d]=o[d]||[]).push(c.closest('.calh-row').querySelector('.calh-nm').textContent);return o},{}));
 ok(rows[iso(0)]&&!rows[iso(0)].includes('Z Vsch')&&rows[iso(1)]&&rows[iso(1)].includes('Z Vsch')&&rows[iso(1)].length===rows[iso(0)].length-1&&rows[iso(2)].includes('Z Vsch'),w+' Zeitplan je Tag '+JSON.stringify(rows));
 ok(await m.evaluate(()=>glCur().name==='Grundgliederung'&&!D.zuege.some(z=>z.name==='Z Vsch')),w+' Zeitplan lässt aktive Gliederung unverändert');}
await m.evaluate(t=>{D.meta.tag=t;render()},iso(1));
r=await m.evaluate(()=>({cur:glCur().name,z:D.zuege.length}));ok(r.cur==='Verschiebung'&&r.z===nz-1,w+' im Zeitraum = Verschiebung '+JSON.stringify(r));
await m.close();}
await b.close();if(bad){console.log('Error',bad);process.exit(1)}})();
