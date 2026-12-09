const {chromium,devices}=require('./pw');
(async()=>{const b=await chromium.launch();const errs=[];let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('FEHLER',m)}};
for (const [n,o] of [['pc',{viewport:{width:1400,height:850}}],['m',devices['iPhone 13']]]){
const ctx=await b.newContext(o);const m=await ctx.newPage();m.on('pageerror',e=>errs.push(n+': '+e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));
await m.evaluate(()=>{setRole('bm');D=demoData();touch();render();});await m.waitForTimeout(400);
await m.evaluate(()=>{ if (typeof FK!=='undefined' && FK.view) FK.view(false); currentTab='termine';D.meta.tag='2026-10-19';render();});await m.waitForTimeout(300);
await m.evaluate(()=>{const e=document.createElement('button');e.id='cal-add';document.body.appendChild(e);e.click();e.remove();});await m.waitForTimeout(300);
const t=await m.evaluate(()=>{const t=D.termine.find(x=>x.id===ui.editTermin);return t&&{v:t.von,b:t.bis,id:t.id}});
console.log(n,'neu',JSON.stringify(t));ok(t&&toM(t.b)-toM(t.v)===60,n+' neuer Termin nicht 1 h');
const k=await m.evaluate(()=>document.querySelectorAll('#cal-panel [data-tmdur],#cal-panel .tp-db').length);
console.log(n,'Dauerknöpfe',k);ok(k===0,n+' Schnellwahl noch da');
const bd=await m.evaluate(()=>{const i=document.querySelector('#cal-panel input[data-key="bisDatum"]');return i&&i.value});ok(bd==='2026-10-19',n+' Bis-Datum fehlt: '+bd);
await m.fill('#cal-panel input[data-key="datum"]','2026-10-20');await m.locator('#cal-panel input[data-key="datum"]').dispatchEvent('change');await m.waitForTimeout(200);
const bd2=await m.evaluate(id=>[document.querySelector('#cal-panel input[data-key="bisDatum"]').value,D.termine.find(x=>x.id===id).bisDatum||'-'].join(' '),t.id);console.log(n,'Datum verschoben',bd2);ok(bd2==='2026-10-20 -',n+' Bis-Datum folgt nicht');
await m.fill('#cal-panel input[data-key="bisDatum"]','2026-10-22');await m.locator('#cal-panel input[data-key="bisDatum"]').dispatchEvent('change');await m.waitForTimeout(300);
const md=await m.evaluate(id=>{const t=D.termine.find(x=>x.id===id);return t.datum+'..'+t.bisDatum+' '+mdT(t)},t.id);console.log(n,'mehrtägig',md);ok(md==='2026-10-20..2026-10-22 true',n+' mehrtägig');
await m.fill('#cal-panel input[data-key="bisDatum"]','2026-10-20');await m.locator('#cal-panel input[data-key="bisDatum"]').dispatchEvent('change');await m.waitForTimeout(300);
ok(await m.evaluate(id=>!D.termine.find(x=>x.id===id).bisDatum,t.id),n+' zurück auf eintägig');
const ov=await m.evaluate(()=>{const p=document.getElementById('cal-panel'),r=p.getBoundingClientRect();return [...p.querySelectorAll('.tp-dt2 input')].filter(i=>{const q=i.getBoundingClientRect();return q.right>r.right+1||q.width<60}).length});ok(ov===0,n+' Datumzeile passt nicht');
await m.fill('#cal-panel input[data-key="bis"]',fm(toM(t.v)+30));await m.locator('#cal-panel input[data-key="bis"]').dispatchEvent('change');await m.waitForTimeout(200);
const t2=await m.evaluate(id=>{const t=D.termine.find(x=>x.id===id);return t.von+'-'+t.bis},t.id);console.log(n,'bis geändert',t2);ok(t2.endsWith(fm(toM(t.v)+30)),n+' Bis nicht übernommen');
}
console.log('Fehler',errs);await b.close();process.exit(bad||errs.length?1:0);})();
function toM(s){return +s.slice(0,2)*60+ +s.slice(3)}function fm(x){return String(Math.floor(x/60)).padStart(2,'0')+':'+String(x%60).padStart(2,'0')}
