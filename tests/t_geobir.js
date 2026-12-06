const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));
// alter Rahmen simulieren
await m.evaluate(()=>{setRole('bm');D=demoData();D.geo={e:2675000,n:1245625,w:2500,h:2500,layer:'ch.swisstopo.pixelkarte-farbe'};delete D.meta.geoBir;const t=D.termine.find(x=>x.lat==null);t.ort='Raum F7';window.__t=t.id;touch();render()});await m.waitForTimeout(700);
console.log(w,await m.evaluate(()=>{const t=D.termine.find(x=>x.id===__t);return JSON.stringify(D.geo)+' ort '+t.ort+' parse P25 '+JSON.stringify(parseFeld('P25'))+' AA3 '+JSON.stringify(parseFeld('AA3'))}).catch(e=>e.message));
await m.screenshot({path:'rev/geobir'+w+'.png'});}
console.log(errs);await b.close()})();
