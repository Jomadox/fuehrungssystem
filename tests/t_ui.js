const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>console.log('PERR',w,e.message));
const ck=async(sel)=>{await m.evaluate(s=>{const e=document.querySelector(s);if(e)e.click();},sel);await m.waitForTimeout(400);};const sh=n=>m.screenshot({path:'rev/ui/'+n+'_'+w+'.png'});
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();D.meta.tag='2026-10-19';const t=NEW({id:"tap1",datum:D.meta.tag,von:"08:00",bis:"14:00",element:"kp",kategorie:"Einsatz",taetigkeit:"Raum sichern",ort:"F7",abhaengig:""});D.termine.push(t);touch();render()});await m.waitForTimeout(700);
await sh('01lage');
await m.evaluate(()=>{const u=[...document.querySelectorAll('#fk [data-uid]')].find(e=>e.dataset.uid!=='kp');u&&u.dispatchEvent(new MouseEvent('click',{bubbles:true}))});await m.waitForTimeout(400);await sh('02zug');
for(const ft of ['kraft','zeit','gl','komp','sel']){await ck('#fk-ftabs [data-ft="'+ft+'"]');await m.waitForTimeout(400);await sh('1'+ft);}
await ck('#fk-gear');await sh('2gear');await ck('#fk-gear');
await ck('#fk-ftabs [data-ft="karte"]');await ck('#fk #sheet .sh-x');
await ck('#fk #fk-set');await sh('3set');await ck('#fk .sh-x');
await ck('#fk #add-b');await sh('3addb');await ck('#fk .fl-x');
await ck('#fk #fk-set');await ck('#set-prt');await sh('3print');await ck('#fk .sh-x');
await m.evaluate(()=>__fkT.openTermin(null,'tap1'));await m.waitForTimeout(500);await sh('4termin');
await ck('#fk-tm [data-apopen]');await sh('5ap1');
await b.close;}await b.close()})();
