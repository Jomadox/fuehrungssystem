const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();D.meta.betreuer=['DOJ','HUJ','PUR','STM','CAM','SNJ','ABC','XYZ'];touch();render()});await m.waitForTimeout(500);
const id=await m.evaluate(()=>{const t=D.termine.find(x=>x.element===D.zuege[0].id);t.betreuung='';return t.id});
await m.evaluate(id=>__fkT.openTermin(null,id),id);await m.waitForTimeout(400);await m.click('#fk-tm [data-tmmore][title="Betreuung"]');await m.waitForTimeout(300);
const btns=()=>m.evaluate(()=>[...document.querySelectorAll('#fk-tm .btb-b')].map(b=>b.textContent+(b.classList.contains('on')?'*':'')).join(','));
console.log(w,'Knöpfe',await btns());
await m.click('#fk-tm [data-btbmore]');await m.waitForTimeout(300);console.log(w,'alle',await btns());
await m.click('#fk-tm [data-btbset$="|XYZ"]');await m.waitForTimeout(300);console.log(w,'gewählt',await m.evaluate(id=>D.termine.find(x=>x.id===id).betreuung,id),await btns());
await m.evaluate(()=>document.querySelector('#fk-tm .btb').scrollIntoView());await m.screenshot({path:'rev/btb'+w+'.png'});
await m.click('#fk-tm [data-btbset$="|XYZ"]');await m.waitForTimeout(300);console.log(w,'abgewählt',JSON.stringify(await m.evaluate(id=>D.termine.find(x=>x.id===id).betreuung,id)));
// Einstellungen ziehen
await m.evaluate(()=>{document.querySelector('#fk-tm #cal-close')?.click()});await m.waitForTimeout(200);
await m.evaluate(()=>document.querySelector('#fk [data-set], #fk #fk-set, #fk [title="Einstellungen"]')?.click());await m.waitForTimeout(400);
const hs=await m.$$('#fk [data-bdrag]');console.log(w,'Griffe',hs.length);
if(hs.length){const a=await hs[0].boundingBox(),c=await hs[3].boundingBox();await hs[0].scrollIntoViewIfNeeded();const a2=await hs[0].boundingBox(),c2=await hs[3].boundingBox();
await m.mouse.move(a2.x+8,a2.y+8);await m.mouse.down();await m.mouse.move(c2.x+8,c2.y+c2.height-2,{steps:8});await m.mouse.up();await m.waitForTimeout(300);
console.log(w,'Reihenfolge',await m.evaluate(()=>D.meta.betreuer.join(',')));await (await m.$('#fk [data-bdrag]')).scrollIntoViewIfNeeded();await m.screenshot({path:'rev/btrset'+w+'.png'});}
}
console.log(errs);await b.close()})();
