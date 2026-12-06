const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(400);
await m.click('#fk-set');await m.waitForTimeout(400);
console.log(w,await m.evaluate(()=>{const s=e=>{const c=getComputedStyle(e);return e.textContent.trim()+'|'+c.width+'|'+c.backgroundColor+'|'+c.color};return [...document.querySelectorAll('#sheet [data-badd],#sheet [data-newall]')].map(s)}));
const n0=await m.evaluate(()=>document.querySelectorAll('#sheet .btr-r').length);await m.click('#sheet [data-badd]');await m.waitForTimeout(300);console.log(w,'badd rows',n0,'->',await m.evaluate(()=>document.querySelectorAll('#sheet .btr-r').length));
await m.screenshot({path:'/tmp/claude-0/-home-user/2e724a4b-0bdf-5fd5-8ec7-0fcf6b7a485a/scratchpad/icadd_'+w+'.png'});}
console.log(errs);await b.close()})();
