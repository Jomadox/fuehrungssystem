const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(600);
let r;
if(w===1400){r=await m.evaluate(()=>{const {kids,MK,moveUnit,map,commit}=__fkT;const u=kids('kp')[0];const p=map.latLngToContainerPoint(map.getCenter());moveUnit(u,map.containerPointToLatLng([p.x-250,p.y]));commit();ui.editTermin=null;const e=MK[u.id].getElement().getBoundingClientRect();return {x:e.x+32,y:e.y+28}});
 console.log('hit',JSON.stringify(r),await m.evaluate(r=>{const e=document.elementFromPoint(r.x,r.y);return e.tagName+' '+(e.closest('.u-ic')?'ic':'')+' '+(e.closest('[id]')||{}).id},r));await m.mouse.move(r.x,r.y);await m.mouse.down();await m.mouse.move(r.x-20,r.y,{steps:4});await m.mouse.move(r.x-120,r.y-120,{steps:10});await m.mouse.up();}
else await m.evaluate(()=>{const {kids,moveUnit,map,commit,openTermin}=__fkT;const z=kids('kp')[1];const tid=moveUnit(z,map.getCenter());commit();openTermin(z.id,tid)});
await m.waitForTimeout(600);
const st=()=>m.evaluate(()=>{const p=document.querySelector('#fk-tm .cal-panel');const r=p&&p.getBoundingClientRect();return {full:document.body.classList.contains('fk-full'),tab:currentTab,tile:!!p,rect:r&&[r.x,r.y,r.width,r.height].map(Math.round),focus:document.activeElement&&document.activeElement.id,parent:p&&document.getElementById('fk-tm').parentElement.id}});
console.log(errs);console.log(w,'dbg',await m.evaluate(()=>ui.editTermin+' '+D.termine.length+' '+!!document.getElementById('fk-tm')));console.log(w,'open',JSON.stringify(await st()));
await m.keyboard.type('Ortskampf');await m.waitForTimeout(100);
await m.evaluate(()=>{const s=document.querySelector('#fk-tm [data-key="kategorie"]');s.value=[...s.options].map(o=>o.value).find(v=>v!==s.value);s.dispatchEvent(new Event('change',{bubbles:true}))});await m.waitForTimeout(300);
console.log(w,'nach kat',JSON.stringify(await st()),await m.evaluate(()=>{const t=D.termine.find(x=>x.id===ui.editTermin);return t&&t.taetigkeit+'|'+t.kategorie}));
await m.screenshot({path:'rev/mvtile'+w+'.png'});
await m.evaluate(()=>document.querySelector('#fk-tm #cal-close').click());await m.waitForTimeout(300);
console.log(w,'zu',JSON.stringify(await st()),await m.evaluate(()=>ui.editTermin));}
console.log(errs);await b.close()})();
