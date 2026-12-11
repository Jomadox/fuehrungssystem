// Status ↔ Kompetenzbaum: Name/Gruppe/Zug öffnen den Baum gefiltert, Reiter Status führt zurück
const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,t)=>{console.log((c?'ok ':'NOK ')+t);if(!c)bad++;};
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>{bad++;console.log('PERR',e.message)});
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('kp');D=demoData();touch();render()});await m.waitForTimeout(400);
await m.click('#fk-ftabs [data-ft="kraft"]');await m.waitForTimeout(500);
const z=await m.evaluate(()=>D.zuege[0].id),g=await m.evaluate(()=>D.zuege[0].gruppen[0].id),pid=await m.evaluate(g=>D.personen.find(p=>p.gruppeId===g).id,g);
const prep=async(st)=>{await m.evaluate(([z,g,st])=>{ui.glEd=false;ui.zkOpen={[z]:true};ui.gkOpen=st.g?{[g]:true}:{};ui.stM=st;render()},[z,g,st]);await m.waitForTimeout(300);};
for(const [sel,exp,st] of [[`[data-egp="${pid}"] .gm-nm`,{z,g,p:pid},{z,g}],[`[data-kkg="${g}"]`,{z,g,p:null},{z,g}],[`[data-kkz="${z}"]`,{z,g:null,p:null},{z}]]){
 await prep(st);await m.click(sel);await m.waitForTimeout(500);
 ok(await m.evaluate(e=>currentTab==='ausbildung'&&ui.akM&&ui.akM.z===e.z&&(ui.akM.g||null)===e.g&&(ui.akM.p||null)===e.p,exp),w+' '+sel.slice(0,12)+' öffnet Baum gefiltert');
 await m.click('#fk-ftabs [data-ft="kraft"]');await m.waitForTimeout(500);ok(await m.evaluate(()=>currentTab==='verband'),w+' Status führt zurück');}
await m.close();}
await b.close();if(bad){console.log('Error',bad);process.exit(1)}})();
