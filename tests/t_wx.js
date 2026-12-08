const {chromium,devices}=require('./pw');
(async()=>{const b=await chromium.launch();const errs=[];let bad=0;const ok=(c,t)=>{console.log(c?'ok':'FALSCH',t);if(!c)bad++;};
for (const [n,o] of [['pc',{viewport:{width:1400,height:850}}],['m',devices['iPhone 13']]]){
const ctx=await b.newContext(o);const m=await ctx.newPage();m.on('pageerror',e=>errs.push(n+': '+e.message));let calls=0,code=71,fail=false;
await ctx.route(/api\.open-meteo\.com/,r=>{calls++;if(fail)return r.abort();const d=new URL(r.request().url()).searchParams.get('start_date');r.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({daily:{time:[d],weather_code:[code],temperature_2m_mean:[-2.4],temperature_2m_min:[-6],temperature_2m_max:[1],apparent_temperature_mean:[-7],precipitation_sum:[4.2],wind_speed_10m_max:[25]}})});});
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));
await m.evaluate(()=>{setRole('bm');D=demoData();touch();FK.open('u:kp');});await m.waitForTimeout(800);
const st=()=>m.evaluate(()=>{const w=document.querySelector('#wx'),h=document.querySelector('#fk header'),r=w.getBoundingClientRect(),hr=h.getBoundingClientRect();return {vis:!w.hidden&&r.width>0,txt:w.textContent,ti:w.title,fit:r.right<=hr.right+1&&r.left>=hr.left-1&&hr.right<=innerWidth,snow:w.innerHTML.includes('stroke-width="2.6"'),hw:h.scrollWidth<=h.clientWidth+1};});
let s=await st();console.log(n,JSON.stringify(s));
ok(s.vis&&s.txt==='-2°'&&s.snow,n+' Wetter sichtbar: Symbol Schnee, Ø −2°');ok(s.fit&&s.hw,n+' passt in Kopfzeile');ok(/gefühlt -7°/.test(s.ti)&&/4.2 mm/.test(s.ti),n+' Details im Tooltip');
const c0=calls;await m.evaluate(()=>FK.open('u:kp'));await m.waitForTimeout(200);ok(calls===c0,n+' kein erneuter Abruf');
await ctx.setOffline(true);await m.evaluate(()=>dispatchEvent(new Event('offline')));await m.waitForTimeout(200);s=await st();ok(!s.vis,n+' offline ausgeblendet');
await ctx.setOffline(false);await m.evaluate(()=>dispatchEvent(new Event('online')));await m.waitForTimeout(400);s=await st();ok(s.vis,n+' online wieder da');
fail=true;code=0;await m.evaluate(()=>{const d=new Date();d.setDate(d.getDate()+2);const p=document.querySelector('#d-pick');p.value=d.toISOString().slice(0,10);p.dispatchEvent(new Event('change',{bubbles:true}));});await m.waitForTimeout(500);s=await st();ok(!s.vis,n+' ohne Antwort ausgeblendet');
fail=false;await m.evaluate(()=>{const d=new Date();d.setDate(d.getDate()+3);const p=document.querySelector('#d-pick');p.value=d.toISOString().slice(0,10);p.dispatchEvent(new Event('change',{bubbles:true}));});await m.waitForTimeout(500);s=await st();ok(s.vis&&!s.snow&&s.txt==='-2°',n+' anderer Tag, Sonne');ok(s.fit&&s.hw,n+' passt mit Jetzt-Knopf');
await m.evaluate(()=>{const d=new Date();d.setDate(d.getDate()+40);const p=document.querySelector('#d-pick');p.value=d.toISOString().slice(0,10);p.dispatchEvent(new Event('change',{bubbles:true}));});await m.waitForTimeout(300);s=await st();ok(!s.vis,n+' ausserhalb Vorhersage ausgeblendet');
await ctx.close();}
console.log('Fehler',errs);if(bad||errs.length)process.exit(1);await b.close();})();
