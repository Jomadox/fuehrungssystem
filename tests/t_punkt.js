const {chromium}=require('./pw');
(async()=>{const b=await chromium.launch();const errs=[];
for(const vp of [{width:1400,height:850},{width:390,height:844}]){
const m=await (await b.newContext({viewport:vp})).newPage();m.on('pageerror',e=>errs.push(e.message));m.on('dialog',d=>d.accept());
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));
await m.evaluate(()=>{try{setRole('bm')}catch(e){};D=demoData();touch();currentTab='pend';ui.fuPend=false;render()});await m.waitForTimeout(400);
await m.click('#fk #add-d');await m.waitForTimeout(150);
await m.click('#fk [data-dpi="punkt|p-fix"]');await m.waitForTimeout(150);
console.log(vp.width,'pal',await m.evaluate(()=>[[...document.querySelectorAll('#fk .sg-grid')[0].querySelectorAll('span')].map(s=>s.textContent).join(','),[...document.querySelectorAll('#fk .sg-k')].map(s=>s.textContent).join(',')]));
await m.click('#fk [data-dpi="punkt|p-posten"]');await m.waitForTimeout(100);await m.click('#fk .sg-chips:not(.dp-pa) [data-ptpa="Rot"]');await m.waitForTimeout(100);
await m.click('#fk #dp-go');await m.waitForTimeout(150);
const box=await m.locator('#fk #map').boundingBox();await m.mouse.click(box.x+box.width/2,box.y+box.height/2);await m.waitForTimeout(300);
const n0=await m.evaluate(()=>D.lage.filter(l=>l.sig&&l.sig.fn==='p-posten').length);
console.log(' placed',n0,'marker',await m.evaluate(()=>document.querySelectorAll('#fk .d-pt').length),'sheet',await m.evaluate(()=>[...document.querySelectorAll('#fk #sheet [data-ptpa].on')].map(b=>b.textContent).join()));
await m.click('#fk #sheet [data-sgfn="p-einr"]');await m.waitForTimeout(150);
console.log(' changed',await m.evaluate(()=>D.lage.filter(l=>l.sig&&l.sig.fn==='p-einr'&&l.partei==='Rot').length));
console.log(' unit editor arts',await m.evaluate(()=>{return 1}));
await m.click('#fk #dr-del');await m.waitForTimeout(150);console.log(' deleted',await m.evaluate(()=>document.querySelectorAll('#fk .d-pt').length));
}
console.log('errs',errs);await b.close();})();
