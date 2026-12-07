const {chromium,devices}=require('./pw');
(async()=>{const b=await chromium.launch();const errs=[];
for (const [n,o] of [['pc',{viewport:{width:1400,height:850}}],['m',devices['iPhone 13']]]){
const m=await (await b.newContext(o)).newPage();m.on('pageerror',e=>errs.push(n+': '+e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));
await m.evaluate(()=>{setRole('bm');D=demoData();touch();currentTab='termine';D.meta.tag='2026-12-09';render();});await m.waitForTimeout(400);
const t=()=>m.evaluate(()=>D.meta.tag+' '+document.querySelector('.cal-tit').textContent);
console.log(n,await t());await m.click('#cal-next');await m.waitForTimeout(200);console.log(n,'next',await t());
await m.click('#cal-prev');await m.click('#cal-prev');await m.waitForTimeout(200);console.log(n,'prev2',await t());}
console.log('Fehler',errs);await b.close();})();
(async()=>{const {chromium,devices}=require('./pw');const b=await chromium.launch();const errs=[];
for (const [n,o] of [['pc',{viewport:{width:1400,height:850}}],['m',devices['iPhone 13']]]){
const m=await (await b.newContext(o)).newPage();m.on('pageerror',e=>errs.push(n+': '+e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));
await m.evaluate(()=>{setRole('bm');D=demoData();touch();currentTab='termine';D.meta.tag='2026-12-09';render();});await m.waitForTimeout(400);
await m.click('#cal-tw');await m.waitForTimeout(200);
console.log(n,'pop',await m.evaluate(()=>{const p=document.querySelector('#wk-pop');return p.querySelector('.wk-h b').textContent+' on='+p.querySelector('.wk-r.on [data-wkd]').dataset.wkd+' rows='+p.querySelectorAll('.wk-r[data-wkp]').length}));
await m.click('#wk-pop [data-wkm]:last-of-type');await m.waitForTimeout(100);
await m.click('#wk-pop [data-wkd="2027-01-20"]');await m.waitForTimeout(300);
console.log(n,'pop zu',await m.evaluate(()=>!document.querySelector('#wk-pop')),'rot',await m.evaluate(()=>[...document.querySelectorAll('.calh-day .calh-lbl,.calh-row .calh-lbl')].filter(e=>getComputedStyle(e).color.includes('255, 59, 48')||getComputedStyle(e).color.includes('208, 0, 0')).length));
console.log(n,'pick',await m.evaluate(()=>D.meta.tag+' '+document.querySelector('.cal-tit').textContent));}
console.log('Fehler2',errs);await b.close();})();
