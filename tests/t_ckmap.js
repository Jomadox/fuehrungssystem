const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];const m=await (await b.newContext({viewport:{width:1400,height:850}})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{try{setRole('bm')}catch(e){};D=demoData();touch();render()});await m.waitForTimeout(400);
const box=await m.locator('#fk #map').boundingBox();
for(const k of ['.ck-t','.ck-d']){await m.click('#fk #clock '+k);await m.waitForTimeout(150);const o=await m.evaluate(()=>document.querySelector('#fk').classList.contains('tlo'));
await m.mouse.click(box.x+box.width-300,box.y+box.height-150);await m.waitForTimeout(200);console.log(k,o,'after map click',await m.evaluate(()=>document.querySelector('#fk').classList.contains('tlo')));}
console.log(errs);await b.close()})();
