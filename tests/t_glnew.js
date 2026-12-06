const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];const m=await (await b.newContext({viewport:{width:1400,height:850}})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(400);
const cnt=()=>m.evaluate(()=>[...document.querySelectorAll('#fk .u-ic')].map(e=>(e.innerHTML.match(/<title>([^<]*)/)||[])[1]+'@'+Math.round(e.getBoundingClientRect().x)+','+Math.round(e.getBoundingClientRect().y)).join(' '));
console.log('before',await cnt());
await m.evaluate(()=>{currentTab='verband';ui.glMode='gl';render()});await m.waitForTimeout(300);
await m.evaluate(()=>document.querySelector('[data-addzug]').click());await m.waitForTimeout(300);
await m.evaluate(()=>{currentTab='pend';render()});await m.waitForTimeout(400);console.log('after',await cnt());
console.log(await m.evaluate(()=>JSON.stringify(D.zuege.map(z=>z.name+':'+z.gruppen.length))+' fkU '+JSON.stringify(Object.keys(D.fkU||{}).length)));
console.log(errs);await b.close()})();
