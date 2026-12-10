// Planentwicklung: eigene Gliederung für den Auftrag (Kopie der Grundgliederung), in der Gliederung wählbar, ausserhalb des Tages Grundgliederung
const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();let bad=0;const T0=new Date(Date.now()+10*864e5).toISOString().slice(0,10),T1=new Date(Date.now()+12*864e5).toISOString().slice(0,10);const ok=(c,t)=>{console.log((c?'ok ':'NOK ')+t);if(!c)bad++;};
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>{bad++;console.log('PERR',e.message)});
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(400);
const tag=await m.evaluate(()=>{const d=new Date(Date.now()+3*864e5),s=d.toISOString().slice(0,10);const t=NEW({id:'tgl1',datum:s,von:'08:00',bis:'14:00',element:'kp',kategorie:'Einsatz',taetigkeit:'Angriff',ort:'',abhaengig:''});D.termine.push(t);touch();D.meta.tag=s;__fkT.openTermin(null,t.id);return s;});await m.waitForTimeout(300);
await m.click('#fk-tm [data-apopen]');await m.waitForTimeout(400);await m.click('[data-aps="4"]');await m.waitForTimeout(600);
ok(await m.isVisible('[data-apgl]'),w+' Symbol in Planentwicklung');
const z0=await m.evaluate(()=>D.zuege.length);
await m.click('[data-apgl]');await m.waitForTimeout(400);
let r=await m.evaluate(()=>({tab:currentTab,mode:ui.glMode,n:D.glStore.length,cur:glCur().name,ap:glCur().ap,von:glCur().von,sel:(document.querySelector('[data-glsel]')||{}).value===glCur().id}));
ok(r.tab==='verband'&&r.mode==='status'&&r.n===2&&r.cur==='Angriff'&&r.ap==='tgl1'&&r.von===tag&&r.sel,w+' Phasen-Gliederung aktiv '+JSON.stringify(r));
await m.evaluate(()=>{D.zuege.push(NEW({id:'zx',name:'Z Phase',gruppen:[]}));touch();render()});
await m.click('#fk-ftabs [data-ft="akt"]');await m.waitForTimeout(500);
r=await m.evaluate(()=>({tab:currentTab,S:ui.apS,ap:ui.ap,on:!!document.querySelector('[data-apgl].on')}));ok(r.tab==='aktion'&&r.S===4&&r.ap==='tgl1'&&r.on,w+' zurück in Planentwicklung '+JSON.stringify(r));
await m.click('[data-apgl]');await m.waitForTimeout(300);ok(await m.evaluate(()=>D.glStore.length===2),w+' keine zweite Kopie');
await m.evaluate(t=>{D.meta.tag=t;render()},T0);await m.waitForTimeout(200);
r=await m.evaluate(()=>({cur:D.glStore.find(g=>g.id===D.meta.glAktiv).name,z:D.zuege.length,ph:D.glStore.find(g=>g.ap==='tgl1').zuege.length}));ok(r.cur==='Grundgliederung'&&r.z===z0&&r.ph===z0+1,w+' anderer Tag = Grundgliederung '+JSON.stringify(r));
await m.evaluate(t=>{D.meta.tag=t;render()},tag);await m.waitForTimeout(200);ok(await m.evaluate(()=>{const g=D.glStore.find(g=>g.ap==='tgl1');return D.meta.glAktiv===g.id&&D.zuege.length===g.zuege.length}),w+' Auftragstag = Phasen-Gliederung');
await m.evaluate(d=>{const t=D.termine.find(x=>x.id==='tgl1');t.datum=d;stamp(t);D.meta.tag=d;render()},T1);ok(await m.evaluate(d=>D.glStore.find(g=>g.ap==='tgl1').von===d&&D.meta.glAktiv===D.glStore.find(g=>g.ap==='tgl1').id,T1),w+' folgt dem Termindatum');
await m.close();}
await b.close();if(bad){console.log('Error',bad);process.exit(1)}})();
