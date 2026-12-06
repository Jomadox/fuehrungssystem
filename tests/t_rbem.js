const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(400);
await m.evaluate(()=>{const e=([...document.querySelectorAll('#fk .u-ic [data-uid]')].find(x=>x.innerHTML.includes('<title>Gegner Gr'))||[...document.querySelectorAll('#fk .u-ic')].find(x=>x.innerHTML.includes('<title>Gegner Gr')));e.dispatchEvent(new MouseEvent('click',{bubbles:true}))});await m.waitForTimeout(300);
console.log(w,await m.evaluate(()=>'meldung '+!!document.querySelector('#sheet [data-fold=Meldung]')+' bem '+!!document.querySelector('#sheet .r-bem')));
await m.fill('#sheet .r-bem','Absicht: Angriff');await m.locator('#sheet .r-bem').blur();await m.waitForTimeout(300);
console.log(w,await m.evaluate(()=>JSON.stringify(D.lage.filter(l=>/Gegner Gr/.test(l.bezeichnung)).map(l=>l.bem))));await m.screenshot({path:'rbem_'+w+'.png'});}
console.log(errs);await b.close()})();
