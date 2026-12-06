const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(500);
await m.click('#fk-ftabs [data-ft="komp"]');await m.waitForTimeout(600);
console.log(w,'Katalog Verband',await m.evaluate(()=>document.getElementById('view').innerText.split('\n').filter(l=>/^Verband$|Verband\b/.test(l)).slice(0,5).join(' | ')));
await m.screenshot({path:'rev/novbk'+w+'.png'});
await m.click('#fk-ftabs [data-ft="karte"]');await m.waitForTimeout(400);
const id=await m.evaluate(()=>{const t=D.termine.find(x=>x.element===D.zuege[1].id);t.kategorie='Ausbildung';return t.id});
await m.evaluate(id=>__fkT.openTermin(null,id),id);await m.waitForTimeout(400);
console.log(w,'Termin',await m.evaluate(()=>[...document.querySelectorAll('#fk-tm .kp-b')].map(b=>b.title).join(',')));}
console.log(errs);await b.close()})();
