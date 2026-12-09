// Lernpfade (Kompetenz): Pfad je Hauptkompetenz, Meilensteine, Kp/Z/Gr/Sdt, Gros, Regler, Pfad ziehen (PC und Handy)
const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];const ok=(c,t)=>{if(!c){errs.push('FAIL '+t);console.log('FAIL',t)}};
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h},hasTouch:w<700})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(500);
await m.click('#fk-ftabs [data-ft="komp"]');await m.waitForTimeout(500);
const q=()=>m.evaluate(()=>({n:document.querySelectorAll('[data-lwn]').length,p:document.querySelectorAll('.lw-p').length,k:document.querySelectorAll('.lw-kid').length,pro:!!document.querySelector('.lw-pro'),gros:!!document.querySelector('.lw-gros'),rng:!!document.querySelector('[data-lwrng]'),ok:document.querySelectorAll('.lw-n.ok,.lw-n.gros').length,nx:document.querySelectorAll('.lw-n.nx').length,bd:document.querySelectorAll('.lw-bd').length,sdt:!!document.querySelector('.lw-c clipPath'),ow:document.documentElement.scrollWidth>innerWidth+2,m:JSON.stringify(ui.akM)}));
let r=await q();console.log(w,'kp',r);ok(r.n>70&&r.p===8&&r.pro&&!r.rng&&r.k>=2&&!r.ow&&!r.sdt,'kp');
const md=await m.evaluate(()=>{const P=[...document.querySelectorAll('[data-lwn]')].map(g=>g.transform.baseVal[0].matrix);let d=1e9;P.forEach((a,i)=>P.forEach((b,j)=>{if(j>i)d=Math.min(d,Math.hypot(a.e-b.e,a.f-b.f))}));return d});console.log('minDist',md.toFixed(1));ok(md>=19,'Abstand');
const ord=await m.evaluate(()=>lwGraph().paths['Sturmgewehr'].join(',')+' '+lwGraph().kats.length+' fe'+document.querySelectorAll('.lw-n.fe').length+' ve'+document.querySelectorAll('.lw-n.ve').length);console.log('Stgw',ord);ok(/^45,47,48,55,49,50,46,51/.test(ord)&&/ 8 fe/.test(ord),'Reihenfolge');
await m.click('.lw-kid >> nth=0');await m.waitForTimeout(300);await m.click('.lw-kid >> nth=0');await m.waitForTimeout(300);r=await q();ok(/"g":"/.test(r.m),'gr');
await m.evaluate(()=>{const g=ui.akM.g,ps=D.personen.filter(p=>p.gruppeId===g&&!noAusb(p));ps.forEach((p,i)=>{['45','47','48','1','2'].forEach(n=>{if(i<ps.length-1)lwSet(p.id,n,'ok')})});touch();render()});await m.waitForTimeout(300);
r=await q();console.log(w,'gr gros',r);ok(r.ok>=5&&r.bd>=3&&r.nx>=1,'gros');
await m.click('[data-lwn="47"]',{force:true});await m.waitForTimeout(300);
const inf=await m.evaluate(()=>[!!document.querySelector('.lw-inf'),document.querySelectorAll('.lw-lk').length,document.querySelectorAll('.lw-x').length]);console.log('info',inf);ok(inf[0]&&inf[1]===1,'info');
await m.click('.lw-lk');await m.waitForTimeout(300);ok(await m.evaluate(()=>!document.querySelector('.lw-lk')),'nachführen');
// Soldat
await m.click('.lw-kid >> nth=0');await m.waitForTimeout(300);r=await q();console.log(w,'sdt',r);ok(r.sdt&&!r.rng,'sdt');
await m.click('[data-lwfoc="Sturmgewehr"]',{force:true});await m.waitForTimeout(300);ok(await m.evaluate(()=>!!document.querySelector('[data-lwrng]')&&!!document.querySelector('.lw-p.on')&&document.querySelectorAll('.lw-pi').length===18&&!document.querySelector('.lw-svg text.lw-t')),'fokus');
await m.evaluate(()=>{const e=document.querySelector('[data-lwrng]');e.value=6;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))});await m.waitForTimeout(300);
const rg=await m.evaluate(()=>{const p=ui.akM.p,P=lwGraph().paths['Sturmgewehr'];return P.map(n=>lwMs(p,n)==='ok'?1:0).join('')});console.log('regler',rg);ok(/^1{6}0+$/.test(rg),'regler');
// Pfad Pistole entlangziehen
const tgt=await m.evaluate(()=>{const k='Pistole',P=lwGraph().paths[k],svg=document.querySelector('[data-lwsvg]'),r=svg.getBoundingClientRect(),v=[-40,-40,1080],s=v[2]/Math.min(r.width,r.height),ox=(r.width-v[2]/s)/2,oy=(r.height-v[2]/s)/2,toS=(x,y)=>[r.left+ox+(x-v[0])/s,r.top+oy+(y-v[1])/s],a=lwAng(k);return [toS(...lwXY(a,LW.R0+6)),toS(...lwXY(a,lwR(k,2)))]});
await m.mouse.move(...tgt[0]);await m.mouse.down();await m.mouse.move(tgt[0][0]+3,tgt[0][1]+3);await m.mouse.move(...tgt[1],{steps:6});await m.mouse.up();await m.waitForTimeout(300);
const pi=await m.evaluate(()=>{const p=ui.akM.p;return lwGraph().paths['Pistole'].map(n=>lwMs(p,n)==='ok'?1:0).join('')+' '+ui.lwFoc});console.log('ziehen',pi);ok(/^1110+ Pistole/.test(pi),'ziehen');
if(w>700){const bx=await (await m.$('[data-lwsvg]')).boundingBox();await m.mouse.move(bx.x+bx.width/2+5,bx.y+bx.height/2+120);for(let i=0;i<6;i++)await m.mouse.wheel(0,-200);await m.waitForTimeout(200);ok(await m.evaluate(()=>!!ui.lwVB),'wheel');}
await m.click('[data-lwup]',{force:true});await m.waitForTimeout(300);r=await q();ok(!r.sdt&&/"g":"/.test(r.m),'up');}
{const m=await (await b.newContext({viewport:{width:1400,height:850}})).newPage();m.on('pageerror',e=>errs.push(e.message));await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{D=demoData();setRole(D.zuege[1].id);touch();render()});await m.waitForTimeout(400);
await m.evaluate(()=>{currentTab='ausbildung';ui.akM={};render()});await m.waitForTimeout(300);const r=await m.evaluate(()=>[JSON.stringify(ui.akM),document.querySelectorAll('[data-lwn]').length]);console.log('zfhr',r);ok(r[1]>70,'zfhr');}
// Soll-Woche
{const m=await (await b.newContext({viewport:{width:1400,height:850}})).newPage();m.on('pageerror',e=>errs.push(e.message));await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(400);
await m.evaluate(()=>{currentTab='ausbildung';const z=D.zuege[0],g=z.gruppen[0];ui.akM={z:z.id,g:g.id};ui.lwFoc='Sturmgewehr';render()});await m.waitForTimeout(300);
const d=new Date(Date.now()-15*864e5),ds=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
await m.fill('[data-lwstart]',ds);await m.dispatchEvent('[data-lwstart]','change');await m.waitForTimeout(200);
await m.fill('[data-lwwo="45"]','1');await m.press('[data-lwwo="45"]','Enter');await m.dispatchEvent('[data-lwwo="45"]','change');await m.waitForTimeout(200);
await m.fill('[data-lwwo="47"]','9');await m.dispatchEvent('[data-lwwo="47"]','change');await m.waitForTimeout(200);
const r=await m.evaluate(()=>[lwWoNow(),JSON.stringify(D.meta.lwWo),!!document.querySelector('.lw-soll'),document.querySelectorAll('.lw-n.od').length,document.querySelectorAll('.lw-wo.od').length,ui.lwSel]);console.log('woche',r);ok(r[0]===3&&r[1]==='{"45":1,"47":9}'&&r[2]&&r[3]===1&&r[4]===1&&!r[5],'woche');}
console.log(errs);if(errs.length)process.exit(1);await b.close()})();
