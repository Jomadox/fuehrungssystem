// Lernweg (Kompetenz): Graph, Hinein-/Herauszoomen Kp/Z/Gr/Sdt, Regler, Gros-Profil, Knoten-Details (PC und Handy)
const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];const ok=(c,t)=>{if(!c){errs.push('FAIL '+t);console.log('FAIL',t)}};
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h},hasTouch:w<700})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(500);
await m.click('#fk-ftabs [data-ft="komp"]');await m.waitForTimeout(500);
const q=()=>m.evaluate(()=>{const s=document.querySelector('[data-lwsvg]');return{n:document.querySelectorAll('[data-lwn]').length,e:document.querySelectorAll('.lw-e').length,k:document.querySelectorAll('.lw-kid').length,pro:!!document.querySelector('.lw-pro'),gros:!!document.querySelector('.lw-gros'),rng:!!document.querySelector('[data-lwrng]'),ok:document.querySelectorAll('.lw-n.ok,.lw-n.gros').length,nx:document.querySelectorAll('.lw-n.nx').length,bd:document.querySelectorAll('.lw-bd').length,sw:s&&Math.round(s.getBoundingClientRect().width),ow:document.documentElement.scrollWidth>innerWidth+2,m:JSON.stringify(ui.akM)}});
let r=await q();console.log(w,'kp',r);ok(r.n>90&&r.e>100&&r.pro&&!r.rng&&r.k>=2&&!r.ow,'kp');
// Mindestabstand der Knoten
const md=await m.evaluate(()=>{const P=[...document.querySelectorAll('[data-lwn]')].map(g=>g.transform.baseVal[0].matrix);let d=1e9;P.forEach((a,i)=>P.forEach((b,j)=>{if(j>i)d=Math.min(d,Math.hypot(a.e-b.e,a.f-b.f))}));return d});console.log('minDist',md.toFixed(1));ok(md>=22,'Abstand');
await m.click('.lw-kid >> nth=0');await m.waitForTimeout(300);r=await q();console.log(w,'zug',r);ok(/"z"/.test(r.m),'zug');
await m.click('.lw-kid >> nth=0');await m.waitForTimeout(300);r=await q();console.log(w,'gr',r);ok(/"g":"/.test(r.m),'gr');
// Gruppe teilweise ausbilden -> Gros, Zahl der Fehlenden
await m.evaluate(()=>{const g=ui.akM.g,ps=D.personen.filter(p=>p.gruppeId===g&&!noAusb(p));ps.forEach((p,i)=>{['1','45','47','3','6'].forEach(n=>{if(i<ps.length-1)lwSet(p.id,n,'ok')})});touch();render()});await m.waitForTimeout(300);
r=await q();console.log(w,'gr gros',r);ok(r.ok>=5&&r.bd>=1&&r.nx>=1,'gros');
await m.click('[data-lwn="47"]',{force:true});await m.waitForTimeout(300);
const inf=await m.evaluate(()=>[!!document.querySelector('.lw-inf'),document.querySelectorAll('.lw-lk').length,document.querySelectorAll('.lw-e.on').length,document.querySelectorAll('.lw-n.lab').length]);console.log('info',inf);ok(inf[0]&&inf[1]===1&&inf[2]>=1,'info');
await m.click('.lw-lk');await m.waitForTimeout(300);ok(await m.evaluate(()=>!document.querySelector('.lw-lk')),'nachführen');
// Soldat
await m.click('.lw-kid >> nth=0');await m.waitForTimeout(300);r=await q();console.log(w,'sdt',r);ok(r.rng&&r.gros!==undefined,'sdt');
await m.evaluate(()=>{const e=document.querySelector('[data-lwrng]');e.value=4;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))});await m.waitForTimeout(300);
const rg=await m.evaluate(()=>{const p=ui.akM.p,G=lwGraph();return [G.L.filter(o=>G.d[o.nr]<=4&&ausbGet(p,String(o.nr))!=='ok'&&ausbGet(p,String(o.nr))!=='np').length,G.L.filter(o=>G.d[o.nr]>4&&ausbGet(p,String(o.nr))==='ok').length,document.querySelector('[data-lwrng]').value]});console.log('regler',rg);ok(rg[0]===0&&rg[1]===0&&rg[2]==='4','regler');
// Kategorie vergrössern + Regler nur dort
await m.click('[data-lwfoc="Sturmgewehr"]',{force:true});await m.waitForTimeout(300);
const fo=await m.evaluate(()=>[document.querySelectorAll('.lw-n.lab').length,!!document.querySelector('.lw-svg.lw-foc'),document.querySelector('[data-lwrng]').value]);console.log('fokus',fo);ok(fo[0]>=10&&fo[1],'fokus');
await m.evaluate(()=>{const e=document.querySelector('[data-lwrng]');e.value=-1;e.dispatchEvent(new Event('change',{bubbles:true}))});await m.waitForTimeout(300);
const f2=await m.evaluate(()=>{const p=ui.akM.p;return [ausbGet(p,'45'),ausbGet(p,'1')]});console.log('fokus regler',f2);ok(f2[0]===''&&f2[1]==='ok','fokus regler');
// Zoom mit Mausrad / Gesamtbild
if(w>700){const bx=await (await m.$('[data-lwsvg]')).boundingBox();await m.mouse.move(bx.x+bx.width/2,bx.y+bx.height/2);for(let i=0;i<6;i++)await m.mouse.wheel(0,-200);await m.waitForTimeout(200);ok(await m.evaluate(()=>!!ui.lwVB&&document.querySelector('.lw-svg').classList.contains('zin')),'wheel');}
// Mitte = herauszoomen
await m.click('[data-lwup]',{force:true});await m.waitForTimeout(300);r=await q();ok(!r.rng&&/"g":"/.test(r.m),'up');
}
// Zfhr: nur eigener Zug
{const m=await (await b.newContext({viewport:{width:1400,height:850}})).newPage();m.on('pageerror',e=>errs.push(e.message));await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{D=demoData();setRole(D.zuege[1].id);touch();render()});await m.waitForTimeout(400);
await m.evaluate(()=>{currentTab='ausbildung';ui.akM={};render()});await m.waitForTimeout(300);const r=await m.evaluate(()=>[JSON.stringify(ui.akM),document.querySelectorAll('.lw-kid').length,document.querySelectorAll('[data-lwn]').length]);console.log('zfhr',r);ok(r[2]>90,'zfhr');}
console.log(errs);if(errs.length)process.exit(1);await b.close()})();
