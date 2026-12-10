// Gliederung im Status (Variante C, 10.12.2026): kein Reiter Gliederung, Ringe öffnen die Gliederung, Status je Mitglied im Patronen-Panel
const {chromium}=require('./pw');const seg=async(m,k)=>{const r=await m.evaluate(k=>{const t=document.querySelector(`#view [data-rgsub="${k}"] text`).getBoundingClientRect();return [t.x+t.width/2,t.y+t.height/2]},k);await m.mouse.click(r[0],r[1]);};(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,t)=>{console.log((c?'ok ':'NOK ')+t);if(!c)bad++;};
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>{bad++;console.log('PERR',e.message)});
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('kp');D=demoData();touch();render()});await m.waitForTimeout(400);
ok(!(await m.$('#fk-ftabs [data-ft="gl"]')),w+' kein Reiter Gliederung');
await m.click('#fk-ftabs [data-ft="kraft"]');await m.waitForTimeout(500);
ok(await m.evaluate(()=>['verband','kdt','kdtStv'].every(k=>{const e=document.querySelector(`.kdo-c [data-meta="${k}"]`);return e&&e.offsetParent})&&!!document.querySelector('.gl-bm,.gl-dd')),w+' Kdo und Gliederungswahl im Status');
const z=await m.evaluate(()=>D.zuege[0].id), g=await m.evaluate(()=>D.zuege[0].gruppen[0].id), pid=await m.evaluate(g=>D.personen.find(p=>p.gruppeId===g).id,g);
if(w>900){
await seg(m,'zug|'+z);await m.waitForTimeout(300);
 ok(await m.evaluate(z=>{const P=document.querySelector('.zug-opn');return P&&P.querySelector(`[data-zug="${z}"][data-k="name"]`)&&P.querySelectorAll('.gr-item').length===D.zuege[0].gruppen.length&&P.querySelector(`[data-addgr="${z}"]`)},z),w+' Zugring öffnet Zug mit allen Gruppen');
 const n0=await m.evaluate(()=>D.zuege[0].gruppen.length);await m.click(`[data-addgr="${z}"]`);await m.waitForTimeout(300);ok(await m.evaluate(n=>D.zuege[0].gruppen.length===n+1,n0),w+' + Gruppe');
 await seg(m,'gr|'+g);await m.waitForTimeout(300);
 ok(await m.evaluate(g=>{const P=document.querySelectorAll('.zug-opn .gr-item');return P.length===1&&P[0].dataset.egg===g&&!!document.querySelector('.gk-det')},g),w+' Gruppenring: Mittel/Systeme und nur diese Gruppe');
 ok(!(await m.$('.mx-det,[data-statsel]')),w+' keine doppelte Soldatentabelle');
}else{
 await seg(m,"zug|"+z);await m.waitForTimeout(300);ok(await m.evaluate(z=>!!document.querySelector(`[data-zug="${z}"][data-k="name"]`),z),w+' Zug: Zugangaben');
 await seg(m,"gr|"+g);await m.waitForTimeout(300);ok(await m.evaluate(g=>!!document.querySelector(`.gr-item[data-egg="${g}"] [data-addmember]`),g),w+' Gruppe: Mitglieder bearbeitbar');
}
await m.click(`[data-egp="${pid}"] [data-pmtog]`);await m.waitForTimeout(300);
ok(await m.evaluate(id=>!!document.querySelector(`.pm-st [data-id="${id}"][data-key="status"]`)&&!!document.querySelector(`.pm-st [data-abk="${id}"]`),pid),w+' Patrone: Status und Abwesenheit');
await m.selectOption(`.pm-st [data-id="${pid}"][data-key="status"]`,'verletzt (selbständig)');await m.waitForTimeout(300);
ok(await m.evaluate(id=>D.personen.find(p=>p.id===id).status==='verletzt (selbständig)'&&document.querySelector(`[data-egp="${id}"]`).classList.contains('gm-x'),pid),w+' Status gesetzt, Mitglied rot');
ok(await m.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),w+' kein Querlauf');
await m.close();}
await b.close();if(bad){console.log('Error',bad);process.exit(1)}})();
