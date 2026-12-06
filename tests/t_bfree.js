const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(400);
const z0=await m.evaluate(()=>D.zuege.length+'/'+D.zuege.reduce((a,z)=>a+z.gruppen.length,0)+' lage '+D.lage.length);
await m.evaluate(()=>document.getElementById('add-b').click());await m.waitForTimeout(300);
if(w<500){await m.evaluate(()=>{const e=document.querySelector('#fk .leaflet-container');e.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,clientX:200,clientY:200}))});}else await m.mouse.dblclick(400,400);
await m.waitForTimeout(500);
console.log(w,z0,'->',await m.evaluate(()=>D.zuege.length+'/'+D.zuege.reduce((a,z)=>a+z.gruppen.length,0)+' lage '+D.lage.length+' last '+JSON.stringify((({partei,bezeichnung})=>({partei,bezeichnung}))(D.lage[D.lage.length-1]))));
console.log(w,'sheet',await m.evaluate(()=>{const s=document.querySelector('#sheet');return !s.hidden+' '+(document.querySelector('#sh-name')||{}).textContent+' ico '+(s.querySelector('.sh-sg svg [fill]')||{getAttribute:()=>''}).getAttribute('fill')}));
await m.evaluate(()=>{const b=document.querySelector('#sheet .sh-sg');b&&b.click()});await m.waitForTimeout(300);
console.log(w,'editor',await m.evaluate(()=>{const p=document.querySelector('#sheet .sgp-c svg [fill]');return p?p.getAttribute('fill'):'-'}),await m.evaluate(()=>[...document.querySelectorAll('#sheet [data-sgf]')].map(e=>e.dataset.sgf).join()));
await m.screenshot({path:'bfree_'+w+'.png'});}
console.log(errs);await b.close()})();
