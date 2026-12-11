// Soldatenzeile in der Gliederung (10.12.2026): Grad, Name, Funktion als Text (Vorschläge), Gesundheit, Abwesend, Mittel (Waffensystem wählbar + weitere Systeme)
const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,t)=>{console.log((c?'ok ':'NOK ')+t);if(!c)bad++;};
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>{bad++;console.log('PERR',e.message)});
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('kp');D=demoData();touch();render()});await m.waitForTimeout(400);
await m.click('#fk-ftabs [data-ft="kraft"]');await m.waitForTimeout(500);
await m.evaluate(()=>{ui.zkOpen={};D.zuege.forEach(z=>ui.zkOpen[z.id]=true);ui.statZug=null;ui.stM={z:D.zuege[0].id,g:D.zuege[0].gruppen[0].id};ui.glEd=true;render()});await m.waitForTimeout(300);
const id=await m.evaluate(()=>D.personen.find(p=>p.gruppeId===D.zuege[0].gruppen[0].id).id), R=`[data-egp="${id}"]`;
ok(await m.evaluate(R=>{const r=document.querySelector(R);return !!r&&['grad','name'].every(k=>r.querySelector(`input[data-key=${k}]`))&&[...r.querySelectorAll('select.gm-fn option')].slice(0,6).map(o=>o.textContent).join()==='–,Grfhr,TrpC,LMg,RGW,Dro'&&r.querySelectorAll('.gm-gsb button svg').length===3&&!!r.querySelector('.ab-b')&&!!r.querySelector('.pm-tog')&&!r.querySelector('.fn-b')},R),w+' Zeile: Grad, Name, Funktion (Auswahl), Gesundheit, Abwesend, Mittel');
ok(await m.evaluate(R=>{const r=document.querySelector(R),b=r.getBoundingClientRect();return [...r.children].filter(e=>e.offsetParent&&!e.classList.contains('eg-grip')).every(e=>{const x=e.getBoundingClientRect();return x.width>=20&&x.right<=b.right+2})&&document.documentElement.scrollWidth<=innerWidth+1},R),w+' Felder passen in die Zeile');
await m.selectOption(R+' select.gm-fn','TRP C');await m.waitForTimeout(300);
ok(await m.evaluate(id=>{const p=D.personen.find(p=>p.id===id);return p.funktion==='TRP C'&&fnOf(p.funktion)[0]==='TRP C'},id),w+' Funktion TrpC gewählt');
ok(await m.evaluate(()=>{const p=D.personen.find(p=>/^fahrer/i.test(p.funktion||''))||(D.personen[5].funktion='Fahrer',touch(),render(),D.personen[5]);const s=document.querySelector(`[data-egp="${p.id}"] select.gm-fn`);return !s||s.value==='Fahrer'}),w+' bestehender Wert bleibt erhalten');
await m.click(R+' [data-pst$="|verletzt (selbständig)"]');await m.waitForTimeout(300);
ok(await m.evaluate(id=>D.personen.find(p=>p.id===id).status==='verletzt (selbständig)'&&document.querySelector(`[data-egp="${id}"]`).classList.contains('gm-x'),id),w+' Gesundheit gesetzt, rot');
await m.evaluate(id=>{['K9.1','K9.2'].forEach(k=>kkLeaves(k).forEach(x=>lwSet(id,x,'ok')));if(window._skC)_skC.clear();touch();render()},id);await m.waitForTimeout(200);
await m.click(R+' .pm-tog');await m.waitForTimeout(300);
await m.selectOption(`[data-phw="${id}"]`,'lmg');await m.waitForTimeout(300);
ok(await m.evaluate(id=>{const p=D.personen.find(p=>p.id===id);return p.hw==='lmg'&&hwOf(p)[0]==='lmg'&&pMi(p).lmg===1},id),w+' Waffensystem LMG gewählt');
await m.selectOption(`[data-pzadd="${id}"]`,'rgw');await m.waitForTimeout(300);
ok(await m.evaluate(id=>(D.personen.find(p=>p.id===id).zs||[]).includes('rgw'),id),w+' weiteres System hinzugefügt');
await m.click(R+' .ab-b');await m.waitForTimeout(200);ok(await m.isVisible('#ab-pop'),w+' Abwesend markieren');
await m.close();}
await b.close();if(bad){console.log('Error',bad);process.exit(1)}})();
