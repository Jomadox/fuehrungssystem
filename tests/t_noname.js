const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];const m=await (await b.newContext({viewport:{width:1400,height:850}})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{try{setRole('bm')}catch(e){};D=demoData();D.linien=[];touch();render()});await m.waitForTimeout(400);
const box=await m.locator('#fk #map').boundingBox();
for(const k of ['phase','punkt|p-fix','text']){await m.click('#fk #add-d');await m.waitForTimeout(100);await m.click(`#fk [data-dpi="${k}"]`);await m.waitForTimeout(100);
console.log(k,'namefield',await m.evaluate(()=>!!document.querySelector('#fk [data-dp="name"]')));
await m.click('#fk #dp-go');for(const [x,y] of (k==='phase'?[[400,400],[600,420]]:[[500,300]])){await m.mouse.click(box.x+x,box.y+y);await m.waitForTimeout(80);}
await m.click('#mode-ok').catch(()=>{});await m.waitForTimeout(200);
console.log(' after',await m.evaluate(()=>[!!document.querySelector('#fk [data-d="name"]'),!!document.querySelector('#fk #dr-txt')]));
if(k!=='text'){await m.fill('#fk [data-d="name"]','ROT');await m.press('#fk [data-d="name"]','Tab');await m.waitForTimeout(100);}
await m.click('#fk #dr-x').catch(()=>{});await m.waitForTimeout(100);}
console.log('names',await m.evaluate(()=>[(D.linien[0]||{}).name,(D.lage.find(l=>l.sig&&l.sig.fn==='p-fix'&&l.bezeichnung==='ROT')||{}).bezeichnung]));
console.log(errs);await b.close()})();
