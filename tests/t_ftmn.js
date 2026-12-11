// Lage: eine Kopfleiste (PC: Datum/Zeit/Zeichnen links, Reiter rechts); Handy: Reiter als Menü ☰
const {chromium}=require('./pw');const ok=(c,t)=>{if(!c){console.error('FEHLER',t);process.exitCode=1}else console.log('ok',t)};
(async()=>{const b=await chromium.launch();for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(600);
const bb=s=>m.evaluate(s=>{const e=document.querySelector(s);if(!e||!e.offsetParent&&getComputedStyle(e).position!=='fixed')return null;const r=e.getBoundingClientRect();return r.width?{x:Math.round(r.x),y:Math.round(r.y),r:Math.round(r.right),b:Math.round(r.bottom)}:null},s);
const par=await m.evaluate(()=>document.getElementById('fk-ftabs').parentElement.tagName);ok(par==='HEADER',w+' Reiter in der Kopfleiste der Lage');
const ck=await bb('#fk #clock'),ad=await bb('#add-d'),ft=await bb('#fk-ftabs'),st=await bb('#fk-set');
if(w>900){ok(ck.r<ad.x&&ad.r<ft.x&&ft.r<st.x,w+' Reihenfolge Zeit · Zeichnen · Reiter · ⚙');ok(Math.abs((ck.y+ck.b)/2-(ft.y+ft.b)/2)<=2,w+' eine Zeile');
  ok(!(await bb('#fk-ftabs .ft-mn')),w+' kein ☰ am PC');
  await m.click('#fk #clock .ck-t');await m.waitForTimeout(300);const p=await bb('#fk .ckpop');ok(p&&p.y>=ft.b,w+' Zeitregler unter der Leiste');await m.click('#fk #clock .ck-t');
  await m.click('#fk-set');await m.waitForTimeout(300);const sh=await bb('#fk #sheet');ok(sh&&sh.y>=ft.b,w+' Einstellungen unter der Leiste');await m.click('#fk-set');await m.waitForTimeout(200);}
else{const mn=await bb('#fk-ftabs .ft-mn');ok(mn&&mn.r<=ck.x,w+' ☰ links in der Kopfleiste');ok(!(await bb('#fk-ftabs [data-ft="kraft"]')),w+' Reiter zugeklappt');
  ok(await m.evaluate(()=>!document.querySelector('#fk-ftabs').getBoundingClientRect().bottom||document.querySelector('#fk-ftabs').getBoundingClientRect().bottom<200),w+' nichts mehr unten');
  await m.click('#fk-ftabs .ft-mn');await m.waitForTimeout(200);const k=await bb('#fk-ftabs [data-ft="kraft"]');ok(k&&k.y>mn.b,w+' Menü klappt auf');
  await m.mouse.click(200,500);await m.waitForTimeout(200);ok(!(await bb('#fk-ftabs [data-ft="kraft"]')),w+' Tippen daneben schliesst');
  await m.click('#fk-ftabs .ft-mn');await m.waitForTimeout(200);await m.click('#fk-ftabs [data-ft="kraft"]');await m.waitForTimeout(700);
  ok(await m.evaluate(()=>document.body.classList.contains('fk-full')&&!document.getElementById('fk-ftabs').classList.contains('open')),w+' Status öffnet');
  const m2=await bb('#fk-ftabs .ft-mn'),g=await bb('#fk-gear');ok(m2&&g&&m2.r<=g.x&&Math.abs(m2.y-g.y)<=2,w+' ☰ im Vollbild neben ⚙');
  await m.click('#fk-ftabs .ft-mn');await m.waitForTimeout(200);const l=await bb('#fk-ftabs [data-ft="karte"]');ok(l&&l.r<=w&&l.x>=0,w+' Menü im Bild');
  await m.click('#fk-ftabs [data-ft="karte"]');await m.waitForTimeout(700);ok(await m.evaluate(()=>!document.body.classList.contains('fk-full')&&document.getElementById('fk-ftabs').parentElement.tagName==='HEADER'),w+' zurück auf Lage');}
}await b.close()})();
