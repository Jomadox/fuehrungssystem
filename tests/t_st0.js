const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(w+e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(600);
console.log(w,'start',await m.evaluate(()=>'sheet='+!document.querySelector('#fk #sheet').hidden+' txt='+document.querySelector('#fk #sheet').innerText.slice(0,40).replace(/\n/g,' ')));
await m.evaluate(()=>{const x=document.querySelector('#fk #sheet .sh-x');x&&x.click()});await m.waitForTimeout(300);console.log(w,'x',await m.evaluate(()=>'sheet='+!document.querySelector('#fk #sheet').hidden));
await m.reload();await m.waitForTimeout(800);console.log(w,'reload',await m.evaluate(()=>'sheet='+!document.querySelector('#fk #sheet').hidden+' '+ROLE));await m.screenshot({path:'rev/st0_'+w+'.png'});}
console.log(errs);await b.close()})();
