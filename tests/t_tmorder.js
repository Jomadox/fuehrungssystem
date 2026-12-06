const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(500);
const id=await m.evaluate(()=>{const t=D.termine.find(x=>x.element===D.zuege[0].id);t.kategorie='Einsatz';t.leistung='';t.taetigkeit='';return t.id});
await m.evaluate(id=>__fkT.openTermin(null,id),id);await m.waitForTimeout(400);
const order=()=>m.evaluate(()=>[...document.querySelectorAll('#fk-tm .cal-panel > label, #fk-tm .cal-panel > div.two, #fk-tm .cal-panel > div:not(.cp-h)')].map(e=>(e.querySelector('[data-key]')||{}).dataset?.key||e.className).join(' > '));
console.log(w,'Einsatz:',await order());
console.log(w,'Vorschläge ohne Leistungen',await m.evaluate(()=>![...document.querySelectorAll('#tm-vs option')].some(o=>o.value==='sperren')));
await m.click('#fk-tm [data-ktv="Ausbildung"]');await m.waitForTimeout(400);console.log(w,'Ausbildung:',await order());
await m.screenshot({path:'rev/tmorder'+w+'.png'});
await m.click('#fk-tm [data-ktv="Ressource"]');await m.waitForTimeout(400);console.log(w,'Ressource:',await order());
}
console.log(errs);await b.close()})();
