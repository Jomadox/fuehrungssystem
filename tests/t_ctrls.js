const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];
const ctx=await b.newContext({viewport:{width:1400,height:850}});
await ctx.addInitScript(()=>{const files=window.__files={};
 const fh=name=>({kind:'file',name,getFile:async()=>{const f=files[name];return {lastModified:f.t,text:async()=>f.c}},createWritable:async()=>{let buf='';return {write:async s=>{buf+=s},close:async()=>{files[name]={c:buf,t:Date.now()+Math.random()}}}}});
 window.__dir={name:'Team',kind:'directory',queryPermission:async()=>'granted',requestPermission:async()=>'granted',entries:async function*(){for(const n of Object.keys(files))yield [n,fh(n)]},getFileHandle:async(n,o)=>{if(!files[n]&&!(o&&o.create))throw new Error('nf');return fh(n)}};
 window.showDirectoryPicker=async()=>{window.__picked=(window.__picked||0)+1;return window.__dir};});
const m=await ctx.newPage();m.on('pageerror',e=>errs.push(e.message));m.on('dialog',d=>{errs.push('dialog');d.dismiss()});
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(500);
// ohne Ordner: Strg+S -> Export
const [dl]=await Promise.all([m.waitForEvent('download',{timeout:5000}).catch(()=>null),m.keyboard.press('Control+s')]);await m.waitForTimeout(800);console.log('export',dl&&dl.suggestedFilename());await m.evaluate(async()=>{FSYNC.S.dir=__dir;FSYNC.S.state='ok'});
console.log('ohne Ordner',await m.evaluate(()=>(window.__picked||0)+' '+!!FSYNC.S.dir+' '+Object.keys(__files).length+' '+(document.getElementById('fs-toast')||{}).textContent));
// mit Ordner, ohne Änderung: trotzdem schreiben
const t0=await m.evaluate(()=>{const k=FSYNC.myName();return __files[k]&&__files[k].t});await m.waitForTimeout(300);
await m.keyboard.press('Control+s');await m.waitForTimeout(800);
console.log('erneut',await m.evaluate(t0=>{const k=FSYNC.myName();return (__files[k].t!==t0)+' '+document.getElementById('fs-toast').textContent+' '+document.getElementById('fs-toast').className},t0));
await m.screenshot({path:'rev/ctrls.png',clip:{x:450,y:0,width:500,height:80}});
console.log(errs);await b.close()})();
