const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(400);
await m.click('#fk-set');await m.waitForTimeout(400);await m.evaluate(()=>document.querySelector('#sheet .fsync').scrollIntoView());
console.log(w,await m.evaluate(()=>{const e=document.querySelector('#sheet [data-fs=pick]');const c=getComputedStyle(e);return e.textContent+'|'+c.backgroundColor+'|'+c.color}));
await m.screenshot({path:'fsb_'+w+'.png'});}console.log(errs);await b.close()})();
