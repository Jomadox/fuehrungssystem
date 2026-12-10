// Status aller Verbände in einem Kreis: Segment je Unterstelltem (Ampel), Antippen = tiefer, Mitte/‹ = zurück; Reiter rechts oben
const {chromium}=require('./pw');const seg=async(m,k)=>{const r=await m.evaluate(k=>{const t=document.querySelector(`#view [data-rgsub="${k}"] text`).getBoundingClientRect();return [t.x+t.width/2,t.y+t.height/2]},k);await m.mouse.click(r[0],r[1]);};(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,t)=>{console.log((c?'ok ':'NOK ')+t);if(!c)bad++;};
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>{bad++;console.log('PERR',e.message)});
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('kp');D=demoData();touch();render()});await m.waitForTimeout(400);
await m.click('#fk-ftabs [data-ft="kraft"]');await m.waitForTimeout(600);
const z=await m.evaluate(()=>D.zuege[0].id),nz=await m.evaluate(()=>D.zuege.length);
ok(await m.evaluate(n=>document.querySelectorAll('#view [data-rgsub^="zug|"]').length===n&&document.querySelectorAll('#view svg.rg').length===1,nz),w+' ein Kreis, Segment je Zug');
ok(await m.evaluate(z=>{const g=D.zuege[0].gruppen.map(g=>g.id),a=sumStatus(g.map(grStatus)).amp,c={gruen:'#34c759',gelb:'#ffcc00',rot:'#FF0000'}[a];return document.querySelector(`[data-rgsub="zug|${z}"] path`).getAttribute('stroke')===c},z),w+' Segmentfarbe = Ampel des Zugs');
if(w>900){const r=await m.evaluate(()=>{const x=document.querySelector('header.app-head').getBoundingClientRect(),c=document.querySelector('#view .card').getBoundingClientRect();return [Math.round(x.right),Math.round(c.right),Math.round(x.top)]});ok(r[0]>r[1]-30&&r[2]<70,w+' Reiter rechts oben '+JSON.stringify(r));}
await seg(m,'zug|'+z);await m.waitForTimeout(400);
const ng=await m.evaluate(()=>D.zuege[0].gruppen.length),g=await m.evaluate(()=>D.zuege[0].gruppen[0].id);
ok(await m.evaluate(n=>document.querySelectorAll('#view [data-rgsub^="gr|"]').length===n,ng),w+' Zug: Segment je Gruppe');
await seg(m,'gr|'+g);await m.waitForTimeout(400);
ok(await m.evaluate(g=>!!document.querySelector(`.gr-item[data-egg="${g}"] [data-addmember]`),g),w+' Gruppe: Mitglieder');
if(w>900){ok(await m.evaluate(()=>!!document.querySelector('.gk-det')&&document.querySelectorAll('.zug-opn .gr-item').length===1),w+' Gruppe: Mittel/Systeme, nur diese Gruppe');
 await m.click('[data-rgup]');await m.waitForTimeout(300);ok(await m.evaluate(()=>!!document.querySelector('#view [data-rgsub^="zug|"]')),w+' ‹ zurück zur Kp');}
ok(await m.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),w+' kein Querlauf');
await m.close();}
await b.close();if(bad){console.log('Error',bad);process.exit(1)}})();
