// Lage: keine Rollenwahl in der Kopfleiste; Rolle nur in den Einstellungen; PC: Reiter + ⚙ oben rechts wie Vollbildseiten, Zeit/Zeichnen darunter
const {chromium}=require('./pw');const ok=(c,t)=>{if(!c){console.error('FEHLER',t);process.exitCode=1}else console.log('ok',t)};
(async()=>{const b=await chromium.launch();for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(600);
const bb=s=>m.evaluate(s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return {x:Math.round(r.x),y:Math.round(r.y),r:Math.round(r.right),b:Math.round(r.bottom),p:e.parentElement.id||e.parentElement.tagName}},s);
ok(!(await m.$('#fk-role')),w+' keine Rollenwahl in der Lage');
const ft=await bb('#fk-ftabs'),st=await bb('#fk-set'),ad=await bb('#add-d'),ck=await bb('#fk #clock');
if(w>900){ok(ft.p==='fk-mtop'&&st.p==='fk-mtop',w+' Reiter und ⚙ oben');ok(st.x>ft.r&&st.r>=ad.r-1,w+' ⚙ ganz rechts');ok(ad.y>=ft.b&&ck.y>=ft.b,w+' Zeit und Zeichnen darunter');
  await m.click('#fk-ftabs [data-ft="komp"]');await m.waitForTimeout(500);const f2=await bb('#fk-ftabs'),g2=await bb('#fk-gear');
  ok(Math.abs(f2.x-ft.x)<=2&&Math.abs(f2.y-ft.y)<=2&&Math.abs(g2.x-st.x)<=2&&Math.abs(g2.y-st.y)<=2,w+' gleicher Ort wie Kompetenz '+JSON.stringify([ft,f2,st,g2]));
  await m.click('#fk-ftabs [data-ft="karte"]');await m.waitForTimeout(500);ok((await bb('#fk-set')).p==='fk-mtop',w+' zurück auf Lage');}
else{ok(ft.p==='BODY'&&ft.y>h-100,w+' Reiter unten wie Vollbild');ok(st.r>=ad.r,w+' ⚙ ganz rechts');}
await m.click('#fk-set');await m.waitForTimeout(300);const n=await m.evaluate(()=>document.querySelectorAll('#fk #sheet .rlsec .rl-b').length);ok(n>=3,w+' Rolle in Einstellungen '+n);
const fm=await m.evaluate(()=>{const r=document.querySelector('#fk #sheet .rlsec'),d=getComputedStyle(r.querySelector('.d-row')),bs=[...r.querySelectorAll('.rl-b')].map(x=>x.getBoundingClientRect()),ex=document.querySelector('#fk #set-exp').getBoundingClientRect();return d.display==='flex'&&d.gap==='8px'&&bs.every(q=>Math.abs(q.height-ex.height)<1)&&bs.every((q,i)=>!i||q.top>bs[i-1].top||q.left>=bs[i-1].right+7)});ok(fm,w+' Rolle formatiert wie Daten');
if(w>900){const z=await m.evaluate(()=>D.zuege.find(z=>!/servizio/i.test(z.name)).id);await m.click(`#fk .rlsec [data-role="${z}"]`);await m.waitForTimeout(400);ok(await m.evaluate(z=>ROLE===z,z),w+' Rollenwechsel über Einstellungen');}
}await b.close()})();
