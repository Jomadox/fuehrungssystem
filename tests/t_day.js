const {chromium,devices}=require('./pw');
(async()=>{const b=await chromium.launch();const errs=[];
for (const [n,o] of [['pc',{viewport:{width:1400,height:850}}],['m',devices['iPhone 13']]]){
const ctx=await b.newContext(o);const m=await ctx.newPage();m.on('pageerror',e=>errs.push(n+': '+e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));
await m.evaluate(()=>{try{setRole('kp')}catch(e){};D=demoData();touch();currentTab='pend';ui.fuPend=false;render()});await m.waitForTimeout(400);
const ck=()=>m.evaluate(()=>document.querySelector('#fk #clock').textContent);
await m.evaluate(()=>{FK.view(false);FK.view(true)});await m.waitForTimeout(200);console.log(n,'reopen',await ck());
await m.click('#fk #clock');await m.waitForTimeout(150);
await m.evaluate(()=>{const d=document.querySelector('#fk #d-pick');d.value='2026-12-05';d.dispatchEvent(new Event('change',{bubbles:true}))});await m.waitForTimeout(200);
console.log(n,'pick',await ck(),await m.evaluate(()=>document.querySelector('#fk #d-pick').value));
await m.screenshot({path:'fk/day_'+n+'.png'});
await m.click('#fk #clock');await m.waitForTimeout(150);console.log(n,'close',await ck());
await ctx.close();}
console.log('errs',errs);await b.close();})();
