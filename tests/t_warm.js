const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];let bad=0;const ok=(c,t)=>{if(!c){bad++;console.log('FEHLER',t)}};
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(400);
const r=await m.evaluate(()=>{const cs=getComputedStyle(document.documentElement);const fk=document.querySelector('#fk');
const all=[...document.querySelectorAll('body *')].map(e=>getComputedStyle(e).backgroundColor);
return {fl:cs.getPropertyValue('--fl').trim(),soft:fk?getComputedStyle(fk).getPropertyValue('--soft').trim():'',neutral:all.filter(c=>c==='rgb(229, 229, 229)').length,warm:all.filter(c=>c==='rgb(237, 235, 230)').length}});
ok(r.fl==='#EDEBE6'&&r.soft==='#EDEBE6'&&r.neutral===0,w+' Flächen warm '+JSON.stringify(r));}
ok(!errs.length,'Seitenfehler '+errs);await b.close();console.log(bad?'FEHLER':'1 Tests ok');process.exit(bad?1:0)})();
