const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h,role] of [[1400,850,'bm'],[390,844,'bm'],[1400,850,'z']]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(r=>{setRole('bm');D=demoData();touch();if(r==='z'){setRole(D.zuege[0].id,true)};render()},role);await m.waitForTimeout(500);
const id=await m.evaluate(()=>{const t=D.termine.find(x=>x.element===D.zuege[0].id);t.kategorie='Einsatz';return t.id});
await m.evaluate(id=>{document.body.classList.add('fk-full');currentTab='termine';ui.editTermin=id;render()},id);await m.waitForTimeout(400);
console.log(w,role,await m.evaluate(()=>{return [...document.querySelectorAll('#cal-panel .tme-b')].map(b=>b.textContent+(b.classList.contains('on')?'*':'')+(b.querySelector('svg')?'':'(kein svg)')).join(', ')}));
console.log(w,role,'Element-Label weg',await m.evaluate(()=>![...document.querySelectorAll('#cal-panel label')].some(l=>/wer führt aus/.test(l.textContent))));
if(role==='bm'){await m.click('#cal-panel [data-tmel$="|'+(await m.evaluate(()=>D.zuege[1].id))+'"]');await m.waitForTimeout(300);console.log(w,'geändert',await m.evaluate(id=>D.termine.find(x=>x.id===id).element===D.zuege[1].id,id));}
await m.screenshot({path:'rev/tmel'+w+role+'.png'});}
console.log(errs);await b.close()})();
