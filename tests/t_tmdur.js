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
const ck=async sel=>{await m.click(sel);await m.waitForTimeout(250)};
ok(await m.evaluate(()=>document.querySelectorAll('#cal-panel input[type=date]').length)===0,n+' Datumsfeld doppelt');
await ck('#cal-panel [data-dpk]');ok(await m.evaluate(()=>!!document.querySelector('.tp-dp')),n+' Kalender öffnet nicht');
await ck(`[data-dpd="${t.id}|2026-10-20"]`);
const e1=await m.evaluate(id=>{const t=D.termine.find(x=>x.id===id);return t.datum+' '+(t.bisDatum||'-')+' '+!!document.querySelector('.tp-dp')},t.id);console.log(n,'ein Klick',e1);ok(e1==='2026-10-20 - true',n+' ein Klick');
await ck(`[data-dpd="${t.id}|2026-10-22"]`);
const e2=await m.evaluate(id=>{const t=D.termine.find(x=>x.id===id);return t.datum+'..'+t.bisDatum+' '+mdT(t)+' '+!!document.querySelector('.tp-dp')+' '+document.querySelector('#cal-panel [data-dpk]').textContent},t.id);console.log(n,'zwei Klicks',e2);ok(e2.startsWith('2026-10-20..2026-10-22 true false'),n+' mehrtägig');
await ck('#cal-panel [data-dpk]');await ck(`[data-dpd="${t.id}|2026-10-21"]`);await m.click('#cal-panel input[data-key="von"]');await m.waitForTimeout(250);
const e3=await m.evaluate(id=>{const t=D.termine.find(x=>x.id===id);return t.datum+' '+(t.bisDatum||'-')+' '+!!document.querySelector('.tp-dp')+' '+(document.activeElement&&document.activeElement.dataset.key)},t.id);console.log(n,'ein Klick, daneben',e3);ok(e3==='2026-10-21 - false von',n+' eintägig/zu');
await ck('#cal-panel [data-dpk]');await ck('.tp-dph [data-dpm="1"]');ok(await m.evaluate(()=>document.querySelector('.tp-dph b').textContent)==='November 2026',n+' Monat weiter');await ck('#cal-panel [data-dpk]');
const line=await m.evaluate(()=>{const r=[...document.querySelectorAll('#cal-panel .tp-dt2 [data-dpk],#cal-panel .tp-dt2 input')].map(x=>Math.round(x.getBoundingClientRect().top));return new Set(r).size+'/'+r.length});console.log(n,"Linie",line,await m.evaluate(()=>[...document.querySelectorAll("#cal-panel .tp-dt2 [data-dpk],#cal-panel .tp-dt2 input")].map(x=>{const q=x.getBoundingClientRect();return Math.round(q.top)+"+"+Math.round(q.height)}).join(" ")));ok(line==='1/3',n+' nicht auf einer Linie');
const ov=await m.evaluate(()=>{const p=document.getElementById('cal-panel'),r=p.getBoundingClientRect();return [...p.querySelectorAll('.tp-dt2 input')].filter(i=>{const q=i.getBoundingClientRect();return q.right>r.right+1||q.width<50}).length});ok(ov===0,n+' Datumzeile passt nicht');
await m.fill('#cal-panel input[data-key="bis"]',fm(toM(t.v)+30));await m.locator('#cal-panel input[data-key="bis"]').dispatchEvent('change');await m.waitForTimeout(200);
const t2=await m.evaluate(id=>{const t=D.termine.find(x=>x.id===id);return t.von+'-'+t.bis},t.id);console.log(n,'bis geändert',t2);ok(t2.endsWith(fm(toM(t.v)+30)),n+' Bis nicht übernommen');
}
console.log('Fehler',errs);await b.close();process.exit(bad||errs.length?1:0);})();
function toM(s){return +s.slice(0,2)*60+ +s.slice(3)}function fm(x){return String(Math.floor(x/60)).padStart(2,'0')+':'+String(x%60).padStart(2,'0')}
