const {chromium,devices}=require('./pw');
(async()=>{const b=await chromium.launch();const errs=[];
for (const [n,o] of [['pc',{viewport:{width:1400,height:850}}],['m',devices['iPhone 13']]]){
const m=await (await b.newContext(o)).newPage();m.on('pageerror',e=>errs.push(n+': '+e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));
await m.evaluate(()=>{setRole('bm');D=demoData();touch();render();});await m.waitForTimeout(400);
await m.evaluate(()=>document.querySelector('#fk-set').click());await m.waitForTimeout(200);if(!await m.$('#set-prt'))continue;await m.evaluate(()=>document.querySelector('#set-prt').click());await m.waitForTimeout(300);
await m.evaluate(()=>document.querySelector('[data-prprod="p-woche"]').click());await m.waitForTimeout(500);
const st=()=>m.evaluate(()=>[...document.querySelectorAll('[data-prwd]')].map(x=>x.textContent+(x.classList.contains('on')?'*':'')).join(' ')+' | Vorschau-Tage '+document.querySelectorAll('#pr-prv .wk-day').length);
console.log(n,await st());
for(const i of [5,6]){await m.evaluate(i=>document.querySelector('[data-prwd="'+i+'"]').click(),i);await m.waitForTimeout(500);}
console.log(n,await st(),JSON.stringify(await m.evaluate(()=>D.meta.wkDays)));
await m.evaluate(()=>document.querySelector('#pr-go').click());await m.waitForTimeout(600);
console.log(n,'Druck',await m.evaluate(()=>currentTab+' Tage '+document.querySelectorAll('.wk-day').length+' '+[...document.querySelectorAll('.wk-day')].map(x=>(x.textContent.match(/^\S+ \S+/)||[''])[0]).join(',')));
const bx=await m.evaluate(()=>{FK.view&&0;return 1});
}
console.log('Fehler',errs);await b.close();})();
