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
const k=await m.evaluate(()=>[...document.querySelectorAll('#cal-panel [data-tmdur]')].map(x=>x.dataset.tmdur.split('|')[1]).join(','));
console.log(n,'Dauerknöpfe',k);ok(k==='md',n+' Schnellwahl noch da');
await m.fill('#cal-panel input[data-key="bis"]',fm(toM(t.v)+30));await m.locator('#cal-panel input[data-key="bis"]').dispatchEvent('change');await m.waitForTimeout(200);
const t2=await m.evaluate(id=>{const t=D.termine.find(x=>x.id===id);return t.von+'-'+t.bis},t.id);console.log(n,'bis geändert',t2);ok(t2.endsWith(fm(toM(t.v)+30)),n+' Bis nicht übernommen');
}
console.log('Fehler',errs);await b.close();process.exit(bad||errs.length?1:0);})();
function toM(s){return +s.slice(0,2)*60+ +s.slice(3)}function fm(x){return String(Math.floor(x/60)).padStart(2,'0')+':'+String(x%60).padStart(2,'0')}
