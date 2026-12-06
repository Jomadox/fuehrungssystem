const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(500);
// aus Vollbild Zeit
const id=await m.evaluate(()=>{const t=D.termine.find(x=>x.element!=='kp');t.ort='Grossmatt';window.__id=t.id;K=undefined;return t.id});
await m.evaluate(id=>{document.body.classList.add('fk-full');currentTab='termine';ui.editTermin=id;render()},id);await m.waitForTimeout(400);
await m.click('#cal-panel [data-ortpick]');await m.waitForTimeout(500);
console.log(w,'Karte offen',await m.evaluate(()=>!document.body.classList.contains('fk-full')+' hint='+document.querySelector('#hint').innerText.slice(0,40)));
await m.screenshot({path:'rev/ortpick'+w+'.png'});
await m.mouse.click(Math.round(w*0.3),Math.round(h*0.5));await m.waitForTimeout(600);
console.log(w,'zurück',await m.evaluate(id=>{const t=D.termine.find(x=>x.id===id);return [document.body.classList.contains('fk-full'),currentTab,ui.editTermin===id,t.ort,t.lat!=null,!!document.querySelector('#cal-panel')].join(' ')},id));
// aus Kachel auf Karte
await m.evaluate(()=>{document.getElementById('fk-full-x').click()});console.log('full?',await m.evaluate(()=>document.body.classList.contains('fk-full')));await m.waitForTimeout(400);
await m.evaluate(id=>__fkT.openTermin(null,id),id);await m.waitForTimeout(400);
await m.click('#fk-tm [data-ortpick]');await m.waitForTimeout(400);await m.mouse.click(Math.round(w*0.6),Math.round(h*0.4));await m.waitForTimeout(500);
console.log(w,'Kachel zurück',await m.evaluate(id=>{const t=D.termine.find(x=>x.id===id);const e=document.getElementById('fk-tm');return [document.body.classList.contains('fk-full'),!!e&&!e.hidden,t.ort].join(' ')},id));
}
console.log(errs);await b.close()})();
