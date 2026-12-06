const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(500);
const id=await m.evaluate(()=>{const z=D.zuege.find(z=>/servizio/i.test(z.name));const t=D.termine.find(x=>x.element===z.id)||D.termine[0];t.element=z.id;t.kategorie='Rapport';t.res='';touch();return t.id});
await m.evaluate(id=>__fkT.openTermin(null,id),id);await m.waitForTimeout(400);
console.log(w,'Kp/Servizio',await m.evaluate(()=>[...document.querySelectorAll('#fk-tm .ra-b')].map(b=>b.textContent).join(' ')));
await m.click('#fk-tm [data-raset$="|FwR"]');await m.waitForTimeout(300);console.log(w,await m.evaluate(id=>D.termine.find(x=>x.id===id).taetigkeit,id));
const id2=await m.evaluate(()=>{const t=D.termine.find(x=>x.element===D.zuege.find(z=>!/servizio/i.test(z.name)).id);t.kategorie='Rapport';t.res='';return t.id});
await m.evaluate(id=>__fkT.openTermin(null,id),id2);await m.waitForTimeout(400);
console.log(w,'Kp/Zug',await m.evaluate(()=>[...document.querySelectorAll('#fk-tm .ra-b')].map(b=>b.textContent).join(' ')));}
console.log(errs);await b.close()})();
