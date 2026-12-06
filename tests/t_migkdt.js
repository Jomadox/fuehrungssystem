const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];const m=await (await b.newContext({viewport:{width:1400,height:850}})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.waitForTimeout(600);
await m.evaluate(()=>{D.meta.kdt='Hptm Dossenbach | Einh BO';D.meta.verband='Inf DD RS Kp 14-1/1';save&&save()});await m.reload();await m.waitForTimeout(800);
await m.evaluate(()=>{currentTab='verband';ui.glMode='gl';render()});await m.waitForTimeout(300);
console.log(await m.evaluate(()=>[...document.querySelectorAll('[data-meta=verband],[data-meta=kdt]')].map(e=>e.value+'|'+e.placeholder).join(' ; ')), await m.evaluate(()=>JSON.stringify(D.meta.kdt)));
console.log(errs);await b.close()})();
