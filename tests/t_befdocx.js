// Befehl als Word (Vorlage befehl_vorlage.dotx) am Ende der Aktionsplanung, PC und Handy
const {chromium}=require('./pw'),fs=require('fs'),os=require('os'),path=require('path');(async()=>{const b=await chromium.launch();let bad=0;
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h},acceptDownloads:true})).newPage();
await m.goto('file://'+path.resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();D.meta.verband='Kp 14-1/1';D.meta.kdt='Hptm Muster';touch();render()});await m.waitForTimeout(500);
await m.evaluate(()=>{const t=NEW({id:"tbd1",datum:D.meta.tag,von:"08:00",bis:"14:00",element:"kp",kategorie:"Einsatz",taetigkeit:"Raum Reppischtal sichern",ort:"F7",abhaengig:""});D.termine.push(t);touch();D.meta.tag=t.datum;__fkT.openTermin(null,t.id);});await m.waitForTimeout(400);
const ap=await m.evaluate(()=>!!document.querySelector('#fk-tm [data-apopen]'));if(!ap){bad++;console.log(w,'Aktionsplanung-Knopf fehlt');}
await m.click('#fk-tm [data-apopen]');await m.waitForTimeout(500);
await m.click('[data-aps="4"]');await m.waitForTimeout(700);
await m.fill('[data-apf="p.lage"]','Lage A & B\n- Punkt <eins>');await m.fill('[data-apf="p.blem"]','Gegner greift von Norden an');
await m.click('[data-apo="2"]');await m.waitForTimeout(200);await m.fill('[data-apf="r.absicht"]','Ich will den Raum halten');
await m.click('[data-apo="4"]');await m.waitForTimeout(200);await m.fill('[data-apf="p.log"]','Vpf ab 12:00');
await m.click('[data-aps="5"]');await m.waitForTimeout(500);
const btn=await m.$('[data-befdocx]');if(!btn||!(await btn.isVisible())){bad++;console.log(w,'Word-Knopf fehlt');continue;}
const [dl]=await Promise.all([m.waitForEvent('download'),btn.click()]);const f=path.join(process.env.BEFDOCX_OUT||os.tmpdir(),'befehl_'+w+'.docx');await dl.saveAs(f);
const buf=fs.readFileSync(f);const ok=buf.slice(0,2).toString()==='PK'&&buf.length>20000&&/\.docx$/.test(dl.suggestedFilename());if(!ok)bad++;
console.log(w,'docx',dl.suggestedFilename(),buf.length,ok?'ok':'FEHLER');}
if(bad)process.exitCode=1;await b.close()})();
