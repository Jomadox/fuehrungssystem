const {chromium,devices}=require('./pw');
(async()=>{const b=await chromium.launch();const errs=[];
for (const [n,o] of [['m',devices['iPhone 13']],['pc',{viewport:{width:1400,height:850}}]]){
const ctx=await b.newContext(o);const m=await ctx.newPage();m.on('pageerror',e=>errs.push(n+': '+e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));
await m.evaluate(()=>{try{setRole('kp')}catch(e){};D=demoData();touch();currentTab='pend';ui.fuPend=false;render()});await m.waitForTimeout(500);
await m.screenshot({path:'fk/chip_'+n+'.png',clip:{x:0,y:0,width:o.viewport?600:390,height:200}});
console.log(n,await m.evaluate(()=>document.querySelector('#fk-role').textContent));
await ctx.close();}
console.log('errs',errs);await b.close();})();
