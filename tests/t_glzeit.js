// Gliederung mit Zeitraum (Datum von–bis neben der Auswahl): gilt an diesen Tagen, Zeitplan zeigt je Tag die gültige Gliederung
const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,t)=>{console.log((c?'ok ':'NOK ')+t);if(!c)bad++;};
const D0=new Date(Date.now()+20*864e5),iso=n=>new Date(D0.getTime()+n*864e5).toISOString().slice(0,10);
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>{bad++;console.log('PERR',e.message)});m.on('dialog',d=>d.accept('Verschiebung'));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(t=>{setRole('bm');D=demoData();D.meta.tag=t;touch();render()},iso(0));await m.waitForTimeout(400);
await m.click('#fk-ftabs [data-ft="gl"]');await m.waitForTimeout(500);await m.click('[data-egtog="kp"]');await m.waitForTimeout(300);
ok(await m.isVisible('.gl-ph input[data-glf="von"]'),w+' Datum neben der Auswahl');
ok(await m.evaluate(()=>document.querySelector('.gl-ph').getBoundingClientRect().right<=innerWidth+1),w+' passt in die Breite');
await m.click('[data-glnew]');await m.waitForTimeout(300);
await m.fill('.gl-ph input[data-glf="von"]',iso(1));await m.waitForTimeout(200);ok(await m.evaluate(d=>glCur().bis===d&&document.querySelector('.gl-ph input[data-glf="bis"]').value===d,iso(2)),w+' Ende = Anfang + 1 Tag');await m.fill('.gl-ph input[data-glf="bis"]',iso(2));await m.waitForTimeout(200);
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
