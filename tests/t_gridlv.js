const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];
const m=await (await b.newContext({viewport:{width:1400,height:850}})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(600);
console.log(await m.evaluate(()=>{const g=D.geo,b=geoBox(g);return JSON.stringify(g)+' emin%cs '+(b.emin%(g.w/D.meta.rasterCols))+' nmax%cs '+(b.nmax%(g.w/D.meta.rasterCols))}));
await m.evaluate(()=>setGeo(Object.assign({},D.geo,{w:6250,h:6250,e:2675321,n:1245777})));await m.waitForTimeout(300);
console.log(await m.evaluate(()=>{const g=D.geo,b=geoBox(g);return JSON.stringify(g)+' '+b.emin+' '+b.nmax}));
console.log(errs);await b.close()})();
