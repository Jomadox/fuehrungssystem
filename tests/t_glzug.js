// Gliederung: Kdo-Angaben immer sichtbar, PC: angetippter Zug darunter mit Gruppen nebeneinander, Handy untereinander; Funktionssignaturen 52.003
const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,t)=>{console.log((c?'ok ':'NOK ')+t);if(!c)bad++;};
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>{bad++;console.log('PERR',e.message)});
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('kp');D=demoData();touch();render()});await m.waitForTimeout(400);
await m.click('#fk-ftabs [data-ft="gl"]');await m.waitForTimeout(500);
ok(await m.evaluate(()=>!document.querySelector('[data-egtog="kp"]')&&['verband','kdt','kdtStv'].every(k=>{const e=document.querySelector(`.kdo-c [data-meta="${k}"]`);return e&&e.offsetParent})),w+' Kdo ohne Aufklappen sichtbar');
if(w>900)ok(await m.evaluate(()=>{const L=[...document.querySelectorAll('.kdo-c input')].map(e=>Math.round(e.getBoundingClientRect().top));return L.every(t=>Math.abs(t-L[0])<3)}),w+' Kdo in einer Zeile');
const zs=await m.$$eval('[data-egtog]',a=>a.map(x=>x.dataset.egtog));
await m.click(`[data-egtog="${zs[1]}"]`);await m.waitForTimeout(300);
if(w>900){ok(await m.evaluate(()=>{const P=document.querySelectorAll('.zug-opn');if(P.length!==1)return false;const G=[...P[0].querySelectorAll('.gr-item')].map(e=>e.getBoundingClientRect());return G.length>1&&G.every(r=>Math.abs(r.top-G[0].top)<2)&&G[1].left>G[0].right-1&&document.documentElement.scrollWidth<=innerWidth+1}),w+' Gruppen nebeneinander unter den Zügen');
 ok(await m.evaluate(()=>{const H=[...document.querySelectorAll('.zug-cols:not(.zug-opn)>.zug-card')].map(e=>e.getBoundingClientRect().top);return H.length>1&&H.every(t=>Math.abs(t-H[0])<2)}),w+' Zugköpfe bleiben in einer Reihe');
 await m.click(`[data-egtog="${zs[2]}"]`);await m.waitForTimeout(300);ok(await m.evaluate(id=>document.querySelectorAll('.zug-opn').length===1&&!!document.querySelector(`.zug-opn [data-egz="${id}"]`),zs[2]),w+' nur ein Zug offen');}
else ok(await m.evaluate(()=>{const G=[...document.querySelectorAll('.zug-card:not(.eg-zu) .gr-item')].map(e=>e.getBoundingClientRect());return G.length>1&&G[1].top>G[0].bottom-1&&document.documentElement.scrollWidth<=innerWidth+1}),w+' Handy: Gruppen untereinander');
ok(await m.evaluate(()=>{const f=n=>FN_L.find(x=>x[0]===n)[2];return /circle/.test(f('LMG'))&&/circle/.test(f('RGW'))&&/circle/.test(f('TRP C'))&&/circle/.test(f('GRFHR'))&&/fill="currentColor"/.test(f('DRO'))&&fnOf('Besatzer')[0]==='BES'}),w+' Signaturen 52.003');
await m.close();}
await b.close();if(bad){console.log('Error',bad);process.exit(1)}})();
