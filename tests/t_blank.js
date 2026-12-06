const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.waitForTimeout(800);
console.log(w,await m.evaluate(()=>JSON.stringify({v:D.meta.verband,k:D.meta.kdt})));
await m.evaluate(()=>{currentTab='verband';ui.glMode='gl';render()});await m.waitForTimeout(300);
console.log(w,await m.evaluate(()=>[...document.querySelectorAll('[data-meta=verband],[data-meta=kdt]')].map(e=>e.value+'|'+e.placeholder).join(' ; ')));}
console.log(errs);await b.close()})();
