const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(w+e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(500);
await m.evaluate(()=>document.querySelector('#fk-ftabs [data-ft="karte"]').click());await m.waitForTimeout(400);
console.log(w,'lage',await m.evaluate(()=>'sheet='+!document.querySelector('#fk #sheet').hidden+' full='+document.body.classList.contains('fk-full')+' on='+document.querySelector('#fk-ftabs .on').dataset.ft+' txt='+document.querySelector('#fk #sheet').innerText.slice(0,60).replace(/\n/g,' ')));
await m.screenshot({path:'rev/ftlage_'+w+'.png'});
await m.evaluate(()=>document.querySelector('#fk-ftabs [data-ft="kraft"]').click());await m.waitForTimeout(500);
console.log(w,'status',await m.evaluate(()=>currentTab+' '+ui.glMode+' full='+document.body.classList.contains('fk-full')+' on='+document.querySelector('#fk-ftabs .on').dataset.ft));}
console.log(errs);await b.close()})();
