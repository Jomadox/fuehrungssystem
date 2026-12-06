const {chromium,devices}=require('./pw');
(async()=>{const b=await chromium.launch();
for (const [n,o] of [['pc',{viewport:{width:1400,height:700}}],['m',devices['iPhone 13']]]){const m=await (await b.newContext(o)).newPage();
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));
await m.evaluate(()=>{try{setRole('bm')}catch(e){};D=demoData();touch()});
for(const t of ['verband','termine']){await m.evaluate(t=>{currentTab=t;ui.glMode='status';render()},t);await m.screenshot({path:`fk/l_${n}_${t}.png`,clip:{x:0,y:0,width:o.viewport?1400:390,height:200}});}}
await b.close();})();
