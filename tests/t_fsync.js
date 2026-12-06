const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(400);
console.log(w,'ok',await m.evaluate(()=>FSYNC.ok));
await m.evaluate(()=>document.querySelector('#fk #fk-set').click());await m.waitForTimeout(300);
console.log(' sec',await m.evaluate(()=>(document.querySelector('#sheet .fsync')||{}).textContent));
const r=await m.evaluate(async()=>{const c=JSON.parse(JSON.stringify(D));const t=c.termine[0];t.taetigkeit='Aus Teams';t.upd=new Date(Date.now()+60000).toISOString();
 const file={kind:'file',getFile:async()=>({lastModified:123,text:async()=>JSON.stringify(c)})};
 FSYNC.S.dir={name:'Fuehrung (Teams)',queryPermission:async()=>'granted',requestPermission:async()=>'granted',entries:async function*(){yield ['Kp.json',file];yield ['x.txt',{kind:'file'}];}};
 await FSYNC.tick();const a=D.termine.find(x=>x.id===t.id).taetigkeit;
 t.taetigkeit='Nochmals';await FSYNC.tick();return a+' / '+D.termine.find(x=>x.id===t.id).taetigkeit+' / '+FSYNC.S.state});
console.log(' tick',r);await m.waitForTimeout(200);
console.log(' sec2',await m.evaluate(()=>(document.querySelector('#sheet .fsync')||{}).textContent));
await m.screenshot({path:'rv/fs_'+w+'.png'});}
console.log(errs);await b.close()})();
