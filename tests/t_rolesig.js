const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(500);
const sig=()=>m.evaluate(()=>{const s=document.querySelector('#fk-role svg');return (s.querySelector('title')||{}).textContent+' '+document.getElementById('fk-role').title});
console.log(w,'kp',await sig());
await m.click('#fk-role');await m.waitForTimeout(300);await m.click('.rd-b[data-setrole]:nth-child(2)');await m.waitForTimeout(600);
console.log(w,'zug',await sig());}
console.log(errs);await b.close()})();
