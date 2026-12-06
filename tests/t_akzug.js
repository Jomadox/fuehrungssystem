const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];
const m=await (await b.newContext({viewport:{width:1400,height:850}})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(500);
await m.click('#fk-ftabs [data-ft="komp"]');await m.waitForTimeout(600);await m.screenshot({path:'rev/akzug.png',clip:{x:0,y:140,width:400,height:300}});
console.log(errs);await b.close()})();
