const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(500);
await m.evaluate(()=>{const e=([...document.querySelectorAll('#fk .u-ic [data-uid]')].find(x=>x.innerHTML.includes('<title>Ambos</title>'))||[...document.querySelectorAll('#fk .u-ic')].find(x=>x.innerHTML.includes('<title>Ambos</title>')));e.dispatchEvent(new MouseEvent('click',{bubbles:true}))});await m.waitForTimeout(400);
const clip=()=>m.evaluate(()=>{const e=document.querySelector('#sheet .lst-m');e.scrollIntoView({block:'center'});const b=e.getBoundingClientRect();return {x:b.x-4,y:b.y-4,width:b.width+8,height:Math.min(b.height+8,700)}});
let c=await clip();await m.screenshot({path:'rev/meld_zu'+w+'.png',clip:c});
await m.click('#sheet .lst-m summary');await m.waitForTimeout(300);c=await clip();await m.screenshot({path:'rev/meld_auf'+w+'.png',clip:c});
console.log(w,await m.evaluate(()=>document.querySelector('#sheet .lst-m pre,#sheet [data-mcopy]').dataset.mcopy));console.log(w,await m.evaluate(()=>document.querySelector('#sheet .lst-m').open+' '+document.querySelectorAll('#sheet .lm-r').length+' '+getComputedStyle(document.querySelector('#sheet .lst-m summary')).cursor));}
console.log(errs);await b.close()})();
