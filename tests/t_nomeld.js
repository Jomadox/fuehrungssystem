const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];let bad=0;const ok=(c,t)=>{if(!c){bad++;console.log('FEHLER',t)}};
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(400);
await m.evaluate(()=>{const e=[...document.querySelectorAll('#fk .u-ic')].find(x=>x.innerHTML.includes('<title>Ambos</title>'));e.dispatchEvent(new MouseEvent('click',{bubbles:true}))});await m.waitForTimeout(400);
const s=await m.evaluate(()=>({bar:!!document.querySelector('#sheet .rs-bar'),m:!!document.querySelector('#sheet [data-rgp="m"]'),z:!!document.querySelector('#sheet [data-rgp="z"]')}));
ok(s.bar&&s.z&&!s.m,w+' Verbandsblatt ohne Meldung '+JSON.stringify(s));
await m.evaluate(()=>{currentTab='systeme';ui.glMode='status';render()});await m.waitForTimeout(300);
const n=await m.evaluate(()=>!document.body.innerHTML.includes('Statusübersicht')?-1:document.querySelectorAll('.lst-m,.mx-meld,[data-mcopy],.lm-c').length);ok(n===0,w+' Status ohne Meldung '+n);}
ok(!errs.length,'Seitenfehler '+errs);await b.close();console.log(bad?'FEHLER':'1 Tests ok');process.exit(bad?1:0)})();
