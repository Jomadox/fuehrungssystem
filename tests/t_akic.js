const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(500);
const id=await m.evaluate(()=>{const t=D.termine.find(x=>x.element===D.zuege[0].id);t.kategorie='Ausbildung';t.kompetenzen='';return t.id});
await m.evaluate(id=>__fkT.openTermin(null,id),id);await m.waitForTimeout(400);
console.log(w,'Kat-Knöpfe',await m.evaluate(()=>document.querySelectorAll('#fk-tm .kp-b svg').length),'Terminkategorien',await m.evaluate(()=>[...document.querySelector('#fk-tm [data-key="kategorie"]').options].map(o=>o.value).join(',')));
if(await m.$('#fk-tm [data-kpall]')){await m.click('#fk-tm [data-kpall]');await m.waitForTimeout(200);}await m.click('#fk-tm [data-kpk$="|Wirken"]');await m.waitForTimeout(300);
await m.click('#fk-tm [data-kpn$="|1.3.3.1"]');await m.waitForTimeout(300);await m.click('#fk-tm [data-kpn$="|1.3.3.2"]');await m.waitForTimeout(300);
console.log(w,'Kompetenzen',await m.evaluate(id=>D.termine.find(x=>x.id===id).kompetenzen,id),await m.evaluate(()=>document.querySelector('#fk-tm .kp-b.has i')?.textContent));
await m.evaluate(()=>document.querySelector('#fk-tm .kp').scrollIntoView());await m.screenshot({path:'rev/akic_tm'+w+'.png'});
await m.click('#fk-tm [data-kpn$="|1.3.3.1"]');await m.waitForTimeout(300);console.log(w,'abgewählt',await m.evaluate(id=>D.termine.find(x=>x.id===id).kompetenzen,id));
await m.evaluate(()=>{__fkT.openTermin&&0;document.body.classList.add('fk-full');currentTab='ausbildung';ui.ausbKat='all';render()});await m.waitForTimeout(400);
console.log(w,'Katalog Symbole',await m.evaluate(()=>document.querySelectorAll('#view .ak-ic').length));await m.screenshot({path:'rev/akic_kat'+w+'.png'});
}
console.log(errs);await b.close()})();
