const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(500);
const id=await m.evaluate(()=>{const t=D.termine.find(x=>x.element===D.zuege[0].id);t.kategorie='Einsatz';t.leistung='';return t.id});
await m.evaluate(id=>__fkT.openTermin(null,id),id);await m.waitForTimeout(400);
console.log(w,'Stufen',await m.evaluate(()=>[...document.querySelectorAll('#fk-tm .lp-l')].map(b=>b.textContent).join(',')));
await m.click('#fk-tm [data-lplv$="|W4"]');await m.waitForTimeout(300);
console.log(w,'Chips',await m.evaluate(()=>[...document.querySelectorAll('#fk-tm .lp-c')].map(b=>b.textContent).join(',')));
await m.click('#fk-tm [data-lpset$="|kanalisieren"]');await m.waitForTimeout(300);
console.log(w,'gesetzt',await m.evaluate(id=>D.termine.find(x=>x.id===id).leistung+' '+document.querySelector('#fk-tm .lp-l.cur')?.textContent,id));
await m.evaluate(()=>document.querySelector('#fk-tm .lp').scrollIntoView());await m.evaluate(()=>document.querySelector('#fk-tm .cal-panel').scrollTop=0);await m.screenshot({path:'rev/lpick'+w+'.png'});
// Vollbild
await m.evaluate(id=>{document.body.classList.add('fk-full');currentTab='termine';ui.editTermin=id;render()},id);await m.waitForTimeout(300);
await m.click('#cal-panel [data-lpset$="|kanalisieren"]');await m.waitForTimeout(300);console.log(w,'Vollbild abwählen',await m.evaluate(id=>JSON.stringify(D.termine.find(x=>x.id===id).leistung),id));
}
console.log(errs);await b.close()})();
