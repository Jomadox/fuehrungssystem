const {chromium,devices}=require('./pw');
(async()=>{const b=await chromium.launch();
for (const [n,o] of [['pc',{viewport:{width:1400,height:850}}],['m',devices['iPhone 13']]]){
const ctx=await b.newContext(o);const m=await ctx.newPage();
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));
await m.evaluate(()=>{try{setRole('bm')}catch(e){};D=demoData();touch();currentTab='lage';render()});await m.waitForTimeout(500);
await m.screenshot({path:'fk/raum_'+n+'.png'});await ctx.close();}
await b.close();})();
