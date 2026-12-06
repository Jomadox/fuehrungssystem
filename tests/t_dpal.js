const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];for(const [w,h] of [[1400,900],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{try{setRole('bm')}catch(e){};D=demoData();touch();render()});await m.waitForTimeout(400);
await m.click('#fk #add-d');await m.waitForTimeout(200);
await m.locator('#fk #sheet').screenshot({path:`dp${w}.png`});
await m.click('#fk [data-dpi="pfeil|neben"]');await m.waitForTimeout(100);await m.click('#fk [data-ptpa="Rot"]');await m.waitForTimeout(100);
console.log(w,await m.evaluate(()=>[...document.querySelectorAll('#fk .dp-b.on span')].map(s=>s.textContent).join()));
await m.click('#fk [data-dpi="punkt|p-posten"]');await m.waitForTimeout(100);console.log(' punkt',await m.evaluate(()=>[...document.querySelectorAll('#fk .dp-b.on span')].map(s=>s.textContent).join(),),await m.evaluate(()=>[...document.querySelectorAll('#fk .sg-k')].map(s=>s.textContent).join()));
}console.log(errs);await b.close()})();
