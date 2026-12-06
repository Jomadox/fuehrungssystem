const {chromium,devices}=require('./pw');
(async()=>{const b=await chromium.launch();const errs=[];
for (const [n,o] of [['pc',{viewport:{width:1400,height:850}}],['m',devices['iPhone 13']]]){
const ctx=await b.newContext(o);const m=await ctx.newPage();m.on('pageerror',e=>errs.push(n+': '+e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));
await m.evaluate(()=>{try{setRole('kp')}catch(e){};D=demoData();touch();currentTab='pend';ui.fuPend=false;render()});await m.waitForTimeout(500);
const st=()=>m.evaluate(()=>document.querySelector('#fk #clock').textContent+' tl:'+(getComputedStyle(document.querySelector('#fk #tl')).display)+' body:'+((document.querySelector('#fk .tl-body')||{}).offsetParent?'y':'n'));
console.log(n,'default',await st());await m.screenshot({path:'fk/clk_'+n+'_0.png'});
await m.click('#fk #clock');await m.waitForTimeout(200);console.log(n,'open',await st());await m.screenshot({path:'fk/clk_'+n+'_1.png'});
await m.evaluate(()=>{const r=document.querySelector('#fk #t-rng');r.value=900;r.dispatchEvent(new Event('change',{bubbles:true}))});await m.waitForTimeout(150);console.log(n,'next',await st());
await m.click('#fk #clock');await m.waitForTimeout(150);console.log(n,'closed',await st());
await ctx.close();}
console.log('errs',errs);await b.close();})();
