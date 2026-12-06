const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(500);
const id=await m.evaluate(()=>{const t=D.termine.find(x=>x.element===D.zuege[0].id);t.kategorie='Ressource';t.res='';t.taetigkeit='';return t.id});
await m.evaluate(id=>__fkT.openTermin(null,id),id);await m.waitForTimeout(400);
console.log(w,'kat',await m.evaluate(()=>document.querySelector('#fk-tm [data-key="kategorie"] option:checked').textContent));
await m.click('#fk-tm [data-raadd]');await m.waitForTimeout(300);
await m.keyboard.type('Wäsche');await m.keyboard.press('Enter');await m.waitForTimeout(400);
console.log(w,await m.evaluate(id=>{const t=D.termine.find(x=>x.id===id);return t.res+'/'+t.taetigkeit+'/'+JSON.stringify(D.meta.resArt)+'/'+[...document.querySelectorAll('#fk-tm .ra-b')].map(b=>b.textContent+(b.classList.contains('on')?'*':'')).join(' ')},id));
await m.screenshot({path:'rev/resadd'+w+'.png'});}
console.log(errs);await b.close()})();
