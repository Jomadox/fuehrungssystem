const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(800);
const st=()=>m.evaluate(()=>{const l=[...document.querySelectorAll('#fk .grd-l b')];return l.length+' '+l.slice(0,3).map(b=>b.textContent+'@'+b.style.left+','+b.style.top).join(' ')});
console.log(w,'Labels',await st(),'Linien',await m.evaluate(()=>document.querySelectorAll('#fk .leaflet-overlay-pane path').length));
await m.screenshot({path:'rev/grid'+w+'.png'});
await m.evaluate(()=>__fkT.map.panBy([150,100],{animate:false}));await m.waitForTimeout(300);console.log(w,'nach Verschieben',await st());
await m.screenshot({path:'rev/grid2_'+w+'.png'});}
console.log(errs);await b.close()})();
