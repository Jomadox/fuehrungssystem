const {chromium,devices}=require('./pw');
(async()=>{const b=await chromium.launch();const errs=[];let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('FEHLER',m)}};
for (const [n,o] of [['pc',{viewport:{width:1400,height:850}}],['m',devices['iPhone 13']]]){
const ctx=await b.newContext(o);const m=await ctx.newPage();m.on('pageerror',e=>errs.push(n+': '+e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));
await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(500);
const id=await m.evaluate(()=>{const t=D.termine.find(x=>x.kategorie==='Rapport'&&/Kaderrapport/.test(x.taetigkeit));t.taetigkeit='Kaderrapport Kp';t.res='KR2';D.meta.trV={KR2:TR_V.KR};return t.id});
await m.evaluate(id=>__fkT.openTermin(null,id),id);await m.waitForTimeout(400);
const cnt=()=>m.evaluate(()=>document.querySelector('#fk-tm .tr-n').textContent);
ok(await cnt()==='0/8',n+' KR erkannt '+await cnt());
await m.click('#fk-tm [data-trop]');await m.waitForTimeout(300);
const tt=await m.evaluate(()=>[...document.querySelectorAll('#fk-tm .tr-t')].map(i=>i.value).join(','));console.log(n,tt);ok(tt.startsWith('Orientierung Kdt'),n+' Vorlage');
await m.click('#fk-tm [data-trok$="|1"]');await m.waitForTimeout(300);ok(await cnt()==='1/8',n+' ✓');
await m.fill('#fk-tm .tr-r:nth-child(1) .tr-nt','Lage Bat\nAbsicht');await m.waitForTimeout(300);
await m.click('#fk-tm [data-trdel$="|7"]');await m.waitForTimeout(300);ok(await cnt()==='1/7',n+' ✕');
await m.click('#fk-tm [data-tradd]');await m.waitForTimeout(300);await m.keyboard.type('Wetter');await m.keyboard.press('Enter');await m.waitForTimeout(200);
ok(await m.evaluate(()=>document.activeElement.classList.contains('tr-nt')&&!!document.querySelector('#fk-tm .tr-l')),n+' Enter -> Notizen, Fenster offen');
await m.click('#fk-tm [data-trsv]');await m.waitForTimeout(300);
const r=await m.evaluate(id=>{const t=D.termine.find(x=>x.id===id);return JSON.stringify([t.trakt.length,t.trakt[0].n,t.trakt[1].ok,t.trakt[7].t,D.meta.trV.KR2.length])},id);console.log(n,r);ok(r==='[8,"Lage Bat\\nAbsicht",true,"Wetter",8]',n+' Daten');
const ov=await m.evaluate(()=>{const p=document.getElementById('cal-panel'),R=p.getBoundingClientRect();return [...p.querySelectorAll('.tr-r *')].filter(e=>e.getBoundingClientRect().right>R.right+1).length});ok(ov===0,n+' passt nicht');
// anderer Rapport mit Art DR: andere Liste
const id2=await m.evaluate(()=>{const t=D.termine.find(x=>x.kategorie==='Ausbildung');t.kategorie='Rapport';t.res='DR';return t.id});
await m.evaluate(id=>__fkT.openTermin(null,id),id2);await m.waitForTimeout(400);ok(await cnt()==='0/7',n+' DR '+await cnt());
await m.click(`#fk-tm [data-raset$="|VpfR"]`);await m.waitForTimeout(300);ok(await cnt()==="0/5",n+" Wechsel auf VpfR-Vorlage "+await cnt());
}
console.log('Fehler',errs);await b.close();process.exit(bad||errs.length?1:0);})();
