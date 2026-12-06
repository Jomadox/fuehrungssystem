const {chromium,devices}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];
for(const mob of [false,true]){const ctx=await b.newContext(mob?{...devices['iPhone 13']}:{viewport:{width:1400,height:850}});const m=await ctx.newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(400);
for(const x of ['#add-r','#add-b']){const n0=await m.evaluate(()=>D.lage.length+'/'+D.zuege.length);
 await m.evaluate(x=>document.querySelector('#fk '+x).click(),x);await m.waitForTimeout(300);
 console.log(mob?'mob':'pc',x,'go-btn',await m.evaluate(()=>!!document.querySelector('#np-go')));
 const z0=await m.evaluate(()=>FK&&1);
 const r=await m.evaluate((x)=>{const r=document.querySelector('#fk .leaflet-container').getBoundingClientRect();return [r.x+r.width*0.35,r.y+r.height*(x==='#add-r'?0.25:0.7)]},x);
 if(!mob) await m.mouse.dblclick(r[0],r[1]); else await m.evaluate(([x,y])=>{const c=document.querySelector('#fk .leaflet-container');c.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,clientX:x,clientY:y}))},r);
 await m.waitForTimeout(500);console.log('  ',n0,'->',await m.evaluate(()=>D.lage.length+'/'+D.zuege.length),await m.evaluate(()=>(document.querySelector('#sh-name')||{}).textContent));
 await m.evaluate(()=>{const x=document.querySelector('#sheet .sh-x');x&&x.click()});await m.waitForTimeout(300);}
// Doppelklick ohne Auswahl zoomt weiterhin
if(!mob){const z=()=>m.evaluate(()=>{const e=document.querySelector('#fk .u-ic');return e.getBoundingClientRect().x});const a=await z();await m.mouse.dblclick(500,600);await m.waitForTimeout(600);console.log('zoom changed',a!==await z());}
await ctx.close();}
console.log(errs);await b.close()})();
