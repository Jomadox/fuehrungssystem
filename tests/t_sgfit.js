const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();for(const [w,h] of [[1400,850],[1366,700],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(400);
await m.click('#fk #add-b');await m.waitForTimeout(300);
console.log(w,h,await m.evaluate(()=>{const s=document.querySelector('#sheet .sh-b');return s.scrollHeight+'/'+s.clientHeight+' sheet '+document.querySelector('#sheet').getBoundingClientRect().height}));
await m.screenshot({path:'rv/sg_'+w+'.png'});
const e=await m.evaluate(()=>{const e=([...document.querySelectorAll('#fk .u-ic [data-uid]')].find(x=>x.innerHTML.includes('<title>Ambos'))||[...document.querySelectorAll('#fk .u-ic')].find(x=>x.innerHTML.includes('<title>Ambos')));e.dispatchEvent(new MouseEvent('click',{bubbles:true}));});await m.waitForTimeout(300);
await m.evaluate(()=>document.querySelector('#sheet [data-sgtog]').click());await m.waitForTimeout(300);
console.log(' edit',await m.evaluate(()=>{const s=document.querySelector('#sheet .sg-ed');return s?s.scrollHeight+'/'+s.clientHeight+' sheetH '+document.querySelector('#sheet').scrollHeight:'-'}));await m.screenshot({path:'rv/sge_'+w+'.png'});}
await b.close()})();
