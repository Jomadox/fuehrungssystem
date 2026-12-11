// Kompetenzen im Status (11.12.2026): Grad/Name/Funktion nur im Bearbeitungsmodus, Name antippen = Kompetenzen Sdt, Zug/Gruppe = Kompetenzbaum, Funktion aus Spez-Kompetenz, System nur mit Kompetenz
const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,t)=>{console.log((c?'ok ':'NOK ')+t);if(!c)bad++;};
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>{bad++;console.log('PERR',e.message)});
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('kp');D=demoData();touch();render()});await m.waitForTimeout(400);
await m.click('#fk-ftabs [data-ft="kraft"]');await m.waitForTimeout(500);
const z=await m.evaluate(()=>D.zuege[0].id),g=await m.evaluate(()=>D.zuege[0].gruppen[0].id),pid=await m.evaluate(g=>D.personen.find(p=>p.gruppeId===g).id,g),R=`[data-egp="${pid}"]`;
ok(await m.evaluate(([z,g])=>{ui.zkOpen={[z]:true};ui.gkOpen={[g]:true};ui.stM={z,g};render();return typeof kkOpen==='function'||!document.querySelector('[data-kkz],[data-kkg],[data-kkp]')},[z,g]),w+' ohne Kompetenzbaum keine toten Knöpfe');
await m.evaluate(([z,g])=>{window._kk=[];window.kkOpen=o=>_kk.push(JSON.stringify(o));ui.glEd=false;ui.zkOpen={[z]:true};ui.gkOpen={[g]:true};ui.stM={z,g};render()},[z,g]);await m.waitForTimeout(300);
ok(await m.evaluate(R=>{const r=document.querySelector(R);return !r.querySelector('input')&&!!r.querySelector('.gm-nm')&&!!r.querySelector('.gm-fnt')},R),w+' ohne Bearbeitung: Grad, Name, Funktion nur Anzeige');
await m.click(R+' .gm-nm');ok(await m.evaluate(id=>_kk.pop()===JSON.stringify({p:id}),pid),w+' Name antippen = Kompetenzen des Sdt');
await m.evaluate(g=>document.querySelector(`[data-kkg="${g}"]`).click(),g);ok(await m.evaluate(g=>_kk.pop()===JSON.stringify({g}),g),w+' Gruppe = Kompetenzbaum der Gruppe');
await m.evaluate(z=>{ui.gkOpen={};ui.stM={z};render()},z);await m.waitForTimeout(200);
await m.click(`[data-kkz="${z}"]`);ok(await m.evaluate(z=>_kk.pop()===JSON.stringify({z}),z),w+' Zug = Kompetenzbaum des Zugs');
if(await m.$('[data-kkk]')){await m.click('[data-kkk]');ok(await m.evaluate(()=>_kk.pop()==='{}'),w+' Kp = Kompetenzbaum Kp');}
await m.evaluate(([z,g])=>{ui.gkOpen={[g]:true};ui.stM={z,g};render()},[z,g]);await m.waitForTimeout(200);
await m.click('[data-gled]');await m.waitForTimeout(200);
ok(await m.evaluate(R=>{const r=document.querySelector(R);return !!r.querySelector('input[data-key=grad]')&&!!r.querySelector('input[data-key=name]')&&!!r.querySelector('select.gm-fn')},R),w+' Bearbeitungsmodus: Grad, Name, Funktion änderbar');
await m.click('[data-gled]');await m.waitForTimeout(200);
ok(await m.evaluate(id=>{window.kkSpez=pid=>pid===id?['RGW']:[];window.kkHas=()=>true;_skC.clear();const p=D.personen.find(p=>p.id===id);p.funktion='';p.fnMan=false;p.hw='';render();return p.funktion==='RGW'&&hwOf(p)[0]==='rgw'},pid),w+' Funktion und Standardsystem aus Spez-Kompetenz');
ok(await m.evaluate(id=>{window.kkHas=(pid,k)=>k!=='K9.2';_skC.clear();const p=D.personen.find(p=>p.id===id);return hwOf(p)[0]===''&&!sysOk(p,'rgw')&&sysOk(p,'lmg')},pid),w+' ohne Kompetenz RGW kein System RGW');
await m.evaluate(id=>{ui.miOpen={[id]:true};render()},pid);await m.waitForTimeout(200);
ok(await m.evaluate(id=>{const s=document.querySelector(`[data-phw="${id}"] option[value=rgw]`),a=document.querySelector(`[data-pzadd="${id}"] option[value=rgw]`);return s&&s.disabled&&(!a||a.disabled)},pid),w+' RGW in der Auswahl gesperrt');
await m.close();}
await b.close();if(bad){console.log('Error',bad);process.exit(1)}})();
