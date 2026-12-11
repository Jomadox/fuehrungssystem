// Selektion nicht mehr als Reiter, sondern Knopf im Status neben Kompetenz (nur Kp Kdt); Status führt zurück
const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,t)=>{console.log((c?'ok ':'NOK ')+t);if(!c)bad++;};
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>{bad++;console.log('PERR',e.message)});
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('kp');D=demoData();touch();render()});await m.waitForTimeout(400);
ok(await m.evaluate(()=>!document.querySelector('#fk-ftabs [data-ft="sel"]')),w+' kein Reiter Selektion');
await m.click('#fk-ftabs [data-ft="kraft"]');await m.waitForTimeout(500);
ok(await m.evaluate(()=>{const k=document.querySelector('[data-kkk]'),s=document.querySelector('[data-kasel]');return !!s&&(!k||k.compareDocumentPosition(s)&Node.DOCUMENT_POSITION_FOLLOWING)}),w+' Knopf Selektion rechts neben Kompetenz');
await m.click('[data-kasel]');await m.waitForTimeout(500);ok(await m.evaluate(()=>currentTab==='kader'&&!!document.querySelector('.ka-steps')),w+' Selektion geöffnet');
await m.click('#fk-ftabs [data-ft="kraft"]');await m.waitForTimeout(500);ok(await m.evaluate(()=>currentTab==='verband'),w+' Status führt zurück');
await m.evaluate(()=>{const z=D.zuege[0];setRole(z.id);render()});await m.waitForTimeout(300);await m.click('#fk-ftabs [data-ft="kraft"]').catch(()=>{});await m.waitForTimeout(400);
ok(await m.evaluate(()=>!document.querySelector('[data-kasel]')),w+' Zfhr: kein Knopf Selektion');
await m.close();}
await b.close();if(bad){console.log('Error',bad);process.exit(1)}})();
