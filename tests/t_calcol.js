const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();D.meta.tag=D.termine[0].datum;const ks=KAT;D.termine.forEach((t,i)=>{t.kategorie=ks[i%ks.length];if(t.kategorie==='Ressource')t.res='Ruhe'});touch();document.body.classList.add('fk-full');currentTab='termine';ui.editTermin=null;render()});await m.waitForTimeout(500);
await m.screenshot({path:'rev/calcol'+w+'.png'});
console.log(w,await m.evaluate(()=>{const e=document.querySelector('#view .cal-ev, #view .ag-it');const c=getComputedStyle(e);return e.className+' | '+c.background.slice(0,60)+' | '+c.borderLeft+' | '+c.color}));}
await b.close()})();
