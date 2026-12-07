const {chromium,devices}=require('./pw');
(async()=>{const b=await chromium.launch();const errs=[];
for (const [n,o] of [['pc',{viewport:{width:1400,height:850}}],['pc2',{viewport:{width:1920,height:1080}}],['m',devices['iPhone 13']]]){
const m=await (await b.newContext(o)).newPage();m.on('pageerror',e=>errs.push(n+': '+e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));
await m.evaluate(()=>{setRole('bm');D=demoData();touch();currentTab='termine';D.meta.tag='2026-10-21';render();});await m.waitForTimeout(500);
console.log(n,await m.evaluate(()=>{const w=document.querySelector('.cal-wrap'),c=document.querySelector('#cal');return JSON.stringify({tit:document.querySelector('.cal-tit').textContent,HOUR_W,tage:document.querySelectorAll('.calh-day').length,wrap:w&&w.clientWidth,cal:c&&c.offsetWidth,scroll:w&&w.scrollWidth>w.clientWidth+1,ag:!!document.querySelector('.ag')})}));
await m.click('#cal-next');await m.waitForTimeout(200);console.log(n,'next',await m.evaluate(()=>D.meta.tag+' '+document.querySelector('.cal-tit').textContent+' Tage '+document.querySelectorAll('.calh-day').length));}
console.log('Fehler',errs);await b.close();})();
