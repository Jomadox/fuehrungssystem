const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(500);
await m.evaluate(()=>{const e=([...document.querySelectorAll('#fk .u-ic [data-uid]')].find(x=>x.innerHTML.includes('<title>Ambos</title>'))||[...document.querySelectorAll('#fk .u-ic')].find(x=>x.innerHTML.includes('<title>Ambos</title>')));e.dispatchEvent(new MouseEvent('click',{bubbles:true}))});await m.waitForTimeout(400);
const r=await m.evaluate(()=>{const e=document.querySelector('#sheet .lst-z');if(!e)return null;e.scrollIntoView({block:'center'});const b=e.getBoundingClientRect();return {x:b.x-6,y:b.y-6,width:b.width+12,height:b.height+12,txt:e.innerText}});
console.log(w,JSON.stringify(r));if(r){delete r.txt;await m.screenshot({path:'rev/lz'+w+'.png',clip:r});}}
console.log(errs);await b.close()})();
