const {chromium,devices}=require('./pw');
(async()=>{const b=await chromium.launch();const errs=[];
for (const [n,o] of [['pc',{viewport:{width:1400,height:850}}],['m',devices['iPhone 13']]]){
const m=await (await b.newContext(o)).newPage();m.on('pageerror',e=>errs.push(n+': '+e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));
await m.evaluate(()=>{setRole('bm');D=demoData();touch();currentTab='termine';D.meta.tag='2026-12-09';render();});await m.waitForTimeout(400);
const t=()=>m.evaluate(()=>D.meta.tag+' '+document.querySelector('.cal-tit').textContent);
console.log(n,await t());await m.click('#cal-next');await m.waitForTimeout(200);console.log(n,'next',await t());
await m.click('#cal-prev');await m.click('#cal-prev');await m.waitForTimeout(200);console.log(n,'prev2',await t());}
console.log('Fehler',errs);await b.close();})();
(async()=>{const {chromium,devices}=require('./pw');const b=await chromium.launch();const errs=[];
for (const [n,o] of [['pc',{viewport:{width:1400,height:850}}],['m',devices['iPhone 13']]]){
const m=await (await b.newContext(o)).newPage();m.on('pageerror',e=>errs.push(n+': '+e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));
await m.evaluate(()=>{setRole('bm');D=demoData();touch();currentTab='termine';D.meta.tag='2026-12-09';render();});await m.waitForTimeout(400);
const r=await m.evaluate(()=>{const a=document.querySelector('#cal-pick').getBoundingClientRect(),h=document.querySelector('.cal-tit').getBoundingClientRect();return [Math.round(a.width),Math.round(h.width),document.elementFromPoint(h.left+h.width/2,h.top+h.height/2).id]});
console.log(n,'Fläche',r);
await m.fill('#cal-pick','2027-01-20');await m.waitForTimeout(300);
console.log(n,'pick',await m.evaluate(()=>D.meta.tag+' '+document.querySelector('.cal-tit').textContent));}
console.log('Fehler2',errs);await b.close();})();
