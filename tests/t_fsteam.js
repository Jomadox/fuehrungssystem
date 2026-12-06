const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];
const ctx=await b.newContext({viewport:{width:1400,height:850}});
await ctx.addInitScript(()=>{const files=window.__files={};
 const fh=name=>({kind:'file',name,getFile:async()=>{const f=files[name];return {lastModified:f.t,text:async()=>f.c}},createWritable:async()=>{let buf='';return {write:async s=>{buf+=s},close:async()=>{files[name]={c:buf,t:Date.now()+Math.random()}}}}});
 window.__dir={name:'Team',kind:'directory',queryPermission:async()=>'granted',requestPermission:async()=>'granted',
  entries:async function*(){for(const n of Object.keys(files))yield [n,fh(n)]},getFileHandle:async(n,o)=>{if(!files[n]&&!(o&&o.create))throw new Error('nf');return fh(n)}};
 window.showDirectoryPicker=async()=>window.__dir;});
const m=await ctx.newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(500);
await m.evaluate(async()=>{FSYNC.S.dir=__dir;FSYNC.S.state='ok';await FSYNC.tick();});await m.waitForTimeout(1500);
console.log('eigene Datei',await m.evaluate(()=>Object.keys(__files).join(',')+' '+FSYNC.myName()));
// Teamkollege: Kopie mit anderer Änderung (Termin A geändert, Termin B gelöscht), eigener Stand: Termin C geändert
const r=await m.evaluate(async()=>{const other=JSON.parse(__files[FSYNC.myName()].c);const later=new Date(Date.now()+5000).toISOString();
 const [a,bb,c]=other.termine;a.taetigkeit='Vom Zfhr geändert';a.upd=later;other.termine=other.termine.filter(x=>x.id!==bb.id);other.tomb=Object.assign({},other.tomb,{[bb.id]:later});other._from='z1';other._fromName='Zfhr Ambos';
 __files['Fuehrung_Zug_Ambos_abcd.json']={c:JSON.stringify(other),t:Date.now()};
 const myc=D.termine.find(x=>x.id===c.id);myc.taetigkeit='Lokal geändert';stamp(myc);touch();save();
 await FSYNC.tick();return {a:a.id,b:bb.id,c:c.id}});
await m.waitForTimeout(4500);
console.log('nach Abgleich',await m.evaluate(r=>{const g=id=>D.termine.find(x=>x.id===id);return JSON.stringify([g(r.a)&&g(r.a).taetigkeit,!!g(r.b),g(r.c)&&g(r.c).taetigkeit])},r));
console.log('eigene Datei enthält beides',await m.evaluate(r=>{const o=JSON.parse(__files[FSYNC.myName()].c);const g=id=>o.termine.find(x=>x.id===id);return JSON.stringify([g(r.a)&&g(r.a).taetigkeit,!!g(r.b),g(r.c)&&g(r.c).taetigkeit])},r));
// kein Hin-und-her: weitere Ticks ohne Änderung schreiben nicht neu
const t0=await m.evaluate(()=>__files[FSYNC.myName()].t);await m.evaluate(async()=>{await FSYNC.tick();await FSYNC.tick()});await m.waitForTimeout(4000);
console.log('ruhig',await m.evaluate(t0=>__files[FSYNC.myName()].t===t0,t0));
console.log(errs);await b.close()})();
