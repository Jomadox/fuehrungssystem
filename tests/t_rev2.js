const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(w+' '+e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(600);
const sh=async n=>{await m.waitForTimeout(450);await m.screenshot({path:'rev/r2_'+w+'_'+n+'.png'});};
for(const k of ['kraft','gl','zeit','komp','sel']){await m.click('#fk-ftabs [data-ft="'+k+'"]');await sh(k);await m.click('#fk-ftabs [data-ft="karte"]');await m.waitForTimeout(300);}
await m.click('#fk-ftabs [data-ft="kraft"]');await m.waitForTimeout(300);await m.click('#fk-ftabs [data-ft="karte"]');
await m.click('#fk-set');await sh('set');await m.keyboard.press('Escape');
await m.evaluate(()=>{const t=D.termine.find(x=>x.element===D.zuege[1].id);t.kategorie='Einsatz';__fkT.openTermin(null,t.id)});await sh('termin');
}
console.log(errs);await b.close()})();
