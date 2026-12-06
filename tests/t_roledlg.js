const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{D=demoData();touch();try{setRole('bm')}catch(e){};render();roleDlg(true)});await m.waitForTimeout(500);
await m.screenshot({path:`rd${w}.png`});
await m.click('.rd-b:nth-child(2)');await m.waitForTimeout(300);console.log(w,await m.evaluate(()=>[ROLE,roleName(),$('#qr-modal').hidden,$('#qr-modal').classList.contains('rd-m')]));}
console.log(errs);await b.close()})();
