// Verbandsblatt: direkt Unterstellte sofort sichtbar, nebeneinander, ohne Scrollen (11.12.2026)
const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,t)=>{console.log((c?'ok ':'NOK ')+t);if(!c)bad++;};
for(const [w,h] of [[1400,850],[1024,768],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>{bad++;console.log('PERR',e.message)});
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('kp');D=demoData();touch();render()});await m.waitForTimeout(600);
for(const k of ['kp','z']){const id=k==='kp'?'kp':await m.evaluate(()=>D.zuege[0].id);await m.evaluate(id=>fkSelect(id),id);await m.waitForTimeout(500);
 const r=await m.evaluate(k=>{const K=[...document.querySelectorAll('#sheet .rs-k .rs-kb')];if(!K.length)return 'keine';const n=k==='kp'?D.zuege.length:D.zuege[0].gruppen.length;const R=K.map(e=>e.getBoundingClientRect());const row=R.every(x=>Math.abs(x.top-R[0].top)<3);const inV=R.every(x=>x.left>=0&&x.right<=innerWidth+1&&x.bottom<=innerHeight+1);const sc=document.querySelector('#sheet .rs-k');return [K.length===n,row,inV,sc.scrollWidth<=sc.clientWidth+1,!document.querySelector('[data-rgp="k"]')].join()},k);
 ok(r==='true,true,true,true,true',w+' '+k+': Unterstellte direkt, nebeneinander, im Bild '+r);}
await m.close();}
await b.close();if(bad){console.log('Error',bad);process.exit(1)}})();
