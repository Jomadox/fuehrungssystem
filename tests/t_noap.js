const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));
const r=await m.evaluate(()=>{setRole('bm');let d=demoData();d.meta.noAP=0;const t=d.termine[0];t.inBearb=true;t.ort='';const f=new Date();f.setDate(f.getDate()+10);t.datum=f.toISOString().slice(0,10);
 d.pend.push({id:'pdib|'+t.id,text:'x',terminId:t.id,auto:'pdib'},{id:'pdort|'+t.id,text:'y',terminId:t.id,auto:'pdort'});D=migrate(d);touch();render();syncAutoPend();
 return [D.pend.filter(p=>/^pd(ib|ort)/.test(p.id)).length,D.termine[0].inBearb,typeof setInBearb]});
console.log(w,'Pendenzen ib/ort',r);
await m.evaluate(()=>{const t=D.termine[0];currentTab='termine';ui.editTermin=t.id;render()});await m.waitForTimeout(300);
console.log(w,'Schalter weg',!(await m.$('#tm-inbearb')),'Panel',!!(await m.$('#cal-panel')));}
console.log(errs);await b.close()})();
