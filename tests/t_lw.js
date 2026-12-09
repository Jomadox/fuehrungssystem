// Kompetenz als Wochenraster: Stränge × Wochen, Kacheln, Pfeile, Soll-Woche ziehen, Vorschlag, Sdt-Regler, Gros (PC und Handy)
const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];const ok=(c,t)=>{if(!c){errs.push('FAIL '+t);console.log('FAIL',t)}};
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h},hasTouch:w<700})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(500);
await m.click('#fk-ftabs [data-ft="komp"]');await m.waitForTimeout(500);
const q=()=>m.evaluate(()=>({t:document.querySelectorAll('.lw2-t').length,rows:document.querySelectorAll('.lw2-row').length,wk:document.querySelectorAll('.lw2-wk').length,ar:document.querySelectorAll('.lw2-a').length,sug:document.querySelectorAll('.lw2-t.sug').length,ok:document.querySelectorAll('.lw2-t.ok,.lw2-t.gros').length,nx:document.querySelectorAll('.lw2-t.nx').length,bd:document.querySelectorAll('.lw2-t b').length,rng:!!document.querySelector('[data-lwrng]'),ow:document.documentElement.scrollWidth>innerWidth+2,m:JSON.stringify(ui.akM)}));
let r=await q();console.log(w,'kp',r);ok(r.t===102&&r.rows===8&&r.wk>=18&&r.ar>50&&r.sug===102&&!r.rng&&!r.ow,'kp');
// Kacheln überlappen nicht
const ov=await m.evaluate(()=>{const R=[...document.querySelectorAll('.lw2-t')].map(e=>e.getBoundingClientRect());let n=0;R.forEach((a,i)=>R.forEach((b,j)=>{if(j>i&&a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)n++}));return n});ok(ov===0,'Überlappung '+ov);
// Aufbau: Stgw Grundlagen vor Manipulation vor Einschiessen
const o=await m.evaluate(()=>[lwWk(45),lwWk(47),lwWk(50),lwWk(46),lwDeps(47).join(',')]);console.log('wochen',o);ok(o[0]<=o[1]&&o[1]<o[2]&&o[2]<o[3],'Aufbau');
await m.click('.lw-kid >> nth=0');await m.waitForTimeout(300);await m.click('.lw-kid >> nth=0');await m.waitForTimeout(300);r=await q();ok(/"g":"/.test(r.m),'gr');
await m.evaluate(()=>{const g=ui.akM.g,ps=D.personen.filter(p=>p.gruppeId===g&&!noAusb(p));ps.forEach((p,i)=>{['45','47','48','1'].forEach(n=>{if(i<ps.length-1)lwSet(p.id,n,'ok')})});touch();render()});await m.waitForTimeout(300);
r=await q();console.log(w,'gros',r);ok(r.ok>=4&&r.bd>=4&&r.nx>=1,'gros');
await m.click('[data-lwn="47"]');await m.waitForTimeout(300);
const inf=await m.evaluate(()=>[!!document.querySelector('.lw2-inf'),document.querySelectorAll('.lw-lk').length,document.querySelectorAll('.lw2-a.on').length,document.querySelectorAll('.lw2-t.dim').length]);console.log('info',inf);ok(inf[0]&&inf[1]===1&&inf[2]>=2&&inf[3]>50,'info');
await m.click('.lw-lk');await m.waitForTimeout(300);ok(await m.evaluate(()=>!document.querySelector('.lw-lk')),'nachführen');
// Soll-Woche im Feld setzen
await m.fill('[data-lwwo="47"]','5');await m.dispatchEvent('[data-lwwo="47"]','change');await m.waitForTimeout(300);ok(await m.evaluate(()=>lwWo(47)===5&&!document.querySelector('.lw2-t.sug[data-lwn="47"]')),'woche feld');
// Ziehen in Woche 9 (PC)
if(w>700){const bx=await (await m.$('[data-lwn="48"]')).boundingBox(),cw=await m.evaluate(()=>lwCW()),wk=await m.evaluate(()=>lwWk(48));const dx=(9-wk)*cw;
await m.mouse.move(bx.x+20,bx.y+15);await m.mouse.down();await m.mouse.move(bx.x+40,bx.y+15);await m.mouse.move(bx.x+20+dx,bx.y+15,{steps:8});await m.mouse.up();await m.waitForTimeout(300);
const r2=await m.evaluate(()=>[lwWo(48),document.querySelectorAll('.lw2-a.bad').length]);console.log('ziehen',r2);ok(r2[0]===9&&r2[1]>=1,'ziehen');}
// Vorschlag übernehmen
await m.click('[data-lwsug]');await m.waitForTimeout(300);ok(await m.evaluate(()=>Object.keys(D.meta.lwWo).length===102&&!document.querySelector('.lw2-t.sug')&&!document.querySelector('[data-lwsug]')),'vorschlag');
// Woche 1 setzen -> laufende Woche
await m.evaluate(()=>{const e=document.querySelector('[data-lwstart]');const d=new Date(Date.now()-15*864e5);e.value=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');e.dispatchEvent(new Event('change',{bubbles:true}))});await m.waitForTimeout(300);
ok(await m.evaluate(()=>lwWoNow()===3&&!!document.querySelector('.lw2-wk.now')&&!!document.querySelector('.lw2-now')&&document.querySelectorAll('.lw2-t.od').length>0),'laufende woche');
// Soldat: Regler bis Woche 3
await m.click('.lw-kid >> nth=0');await m.waitForTimeout(300);r=await q();ok(r.rng,'sdt');
await m.evaluate(()=>{const e=document.querySelector('[data-lwrng]');e.value=3;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))});await m.waitForTimeout(300);
const rg=await m.evaluate(()=>{const p=ui.akM.p,ids=Object.keys(lwGraph().M).map(Number);return [ids.filter(id=>lwWk(id)<=3&&lwMs(p,id)==='').length,ids.filter(id=>lwWk(id)>3&&lwMs(p,id)==='ok').length,document.querySelector('[data-lwrng]').value]});console.log('regler',rg);ok(rg[0]===0&&rg[1]===0&&rg[2]==='3','regler');
await m.click('[data-lwn="45"]');await m.waitForTimeout(150);await m.click('[data-lwn="45"]');await m.waitForTimeout(300);ok(await m.evaluate(()=>lwMs(ui.akM.p,45)===''),'doppelklick');
}
{const m=await (await b.newContext({viewport:{width:1400,height:850}})).newPage();m.on('pageerror',e=>errs.push(e.message));await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{D=demoData();setRole(D.zuege[1].id);touch();render()});await m.waitForTimeout(400);
await m.evaluate(()=>{currentTab='ausbildung';ui.akM={};render()});await m.waitForTimeout(300);const r=await m.evaluate(()=>[document.querySelectorAll('.lw2-t').length,!!document.querySelector('[data-lwsug]'),document.querySelector('[data-lwstart]').disabled]);console.log('zfhr',r);ok(r[0]===102&&!r[1]&&r[2],'zfhr');}
console.log(errs);if(errs.length)process.exit(1);await b.close()})();
