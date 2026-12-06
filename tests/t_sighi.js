const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(800);
await m.evaluate(()=>{const s=document.createElement('style');s.textContent='.leaflet-tile-pane{background:#c9d6b8}';document.body.appendChild(s)});
await m.screenshot({path:'rev/sighi'+w+'.png'});}await b.close()})();
