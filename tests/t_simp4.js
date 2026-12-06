const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];const m=await (await b.newContext({viewport:{width:1400,height:850}})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(500);
await m.evaluate(()=>document.querySelector('#fk-ftabs [data-ft="zeit"]').click());await m.waitForTimeout(700);
const info=()=>m.evaluate(()=>({days:calShownDays().length,tit:(document.querySelector('.cal-tit')||{}).textContent,sy:scrollY,sc:[...document.querySelectorAll('*')].filter(e=>e.scrollTop>0).map(e=>(e.id||e.className)+':'+e.scrollTop).join(',')}));
console.log(await info());await m.screenshot({path:'sv/z0.png'});
await m.mouse.move(700,500);for(let i=0;i<6;i++){await m.mouse.wheel(0,1500);await m.waitForTimeout(500);}
console.log(await info());await m.screenshot({path:'sv/z1.png'});
await m.evaluate(()=>document.getElementById('cal-next').click());await m.waitForTimeout(300);console.log(await info());
console.log(errs);await b.close()})();
