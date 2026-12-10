const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(500);
await m.evaluate(()=>roleDlg(false));await m.waitForTimeout(400);
console.log(w,await m.evaluate(()=>{const r=document.querySelector('#qr-modal .qr-box').getBoundingClientRect();return 'oben '+Math.round(r.top)+' unten '+Math.round(innerHeight-r.bottom)+' links '+Math.round(r.left)+' rechts '+Math.round(innerWidth-r.right)+' tabs '+getComputedStyle(document.getElementById('fk-ftabs')).display}));
await m.screenshot({path:'rev/rdc'+w+'.png'});await m.click('.rd-b[data-setrole]:nth-child(2)');await m.waitForTimeout(500);
console.log(w,'danach tabs',await m.evaluate(()=>getComputedStyle(document.getElementById('fk-ftabs')).display));}
console.log(errs);await b.close()})();
