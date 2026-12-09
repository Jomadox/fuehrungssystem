// Übungskonzept: Verbandsausbildung im Termin, 5 Reiter, eigene Zeichnungsebenen (PC und Handy)
const {chromium}=require('./pw');const ok=(c,m)=>{if(!c){console.log('Error: '+m);process.exitCode=1}};
(async()=>{const b=await chromium.launch();for(const vp of [{width:1400,height:850},{width:390,height:844}]){const m=await (await b.newContext({viewport:vp})).newPage();const C=async q=>{await m.evaluate(q=>{const e=document.querySelector(q);if(e)e.scrollIntoView({block:'center'})},q);await m.click(q)};
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(400);
await m.evaluate(()=>{const t=NEW({id:"tuk1",datum:D.meta.tag,von:"08:00",bis:"16:00",element:"kp",kategorie:"Ausbildung",taetigkeit:"",ort:"",abhaengig:""});D.termine.push(t);touch();__fkT.openTermin(null,t.id);});await m.waitForTimeout(400);
ok(!(await m.$('#fk-tm [data-ukopen]')),'Knopf vor Wahl');if(await m.$('#fk-tm [data-kpall]')){await m.click('#fk-tm [data-kpall]');await m.waitForTimeout(200);}await m.click('#fk-tm [data-kpk$="|Verbandsausbildung"]');await m.waitForTimeout(200);
await m.click('#fk-tm [data-ukopen]');await m.waitForTimeout(500);
ok(await m.evaluate(()=>currentTab==='uebung'&&document.querySelectorAll('#view .uk-tabs button').length===5),'5 Reiter');
await C('#view [data-ukc="gef|gs"]');await m.fill('#view .uk-th','Angriff Zug');await m.waitForTimeout(100);
ok(await m.evaluate(()=>{const R=D.uebung[0];return R.gef==='gs'&&R.thema==='Angriff Zug'&&D.termine.find(x=>x.id==='tuk1').taetigkeit==='Angriff Zug'}),'Technisches');
await C('#view [data-ukc="fzadd|"]');ok(await m.evaluate(()=>D.uebung[0].fz.length===4),'Ziel +');
await C('#view [data-ukorg="ul"]');await C('#view [data-ukorg="opf"]');ok(await m.evaluate(()=>D.uebung[0].org.fl.opf==='ul'),'Führung');
await C('#view [data-ukc="om|k"]');await C('#view [data-ukorg="sr"]');await C('#view [data-ukorg="opf"]');ok(await m.evaluate(()=>D.uebung[0].org.fk.some(([a,c])=>a==='sr'&&c==='opf')),'Funk');
await C('#view [data-ukorg="abs"]');await m.fill('#view .uk-os input','Wm Muster');await C('#view [data-ukc="off|abs"]');ok(await m.evaluate(()=>D.uebung[0].org.n.abs==='Wm Muster'&&D.uebung[0].org.off.abs&&!!document.querySelector('.uk-ooff button')),'Rolle aus '+await m.evaluate(()=>JSON.stringify(D.uebung[0].org)));
await C('#view [data-ukc="r|2"]');await m.waitForTimeout(600);ok(await m.evaluate(()=>!!document.querySelector('#view .ap-fk #fk')),'Karte Taktisch');
await m.fill('#view textarea[data-ukf="tak.p.lage"]','Gegner im Raum X');
const nl=await m.evaluate(()=>D.linien.length);
await m.evaluate(()=>{const R=D.uebung[0];apSwap(R.tak.ly);D.linien.push(NEW({id:'Lt1',typ:'linie',pts:[[46.95,7.44],[46.96,7.45]]}));apUnswap();});
ok(await m.evaluate(n=>D.linien.length===n&&D.aplin.some(x=>x.id==='Lt1'&&x.apv===D.uebung[0].tak.ly),nl),'eigene Ebene');
await C('#view [data-ukc="o|2"]');await m.fill('#view textarea[data-ukf="tak.p.absicht"]','Ich will');
await C('#view [data-ukc="r|3"]');await m.waitForTimeout(500);ok(await m.evaluate(()=>!!document.querySelector('#view .ap-fk #fk')),'Karte Phase');
ok(await m.evaluate(()=>!document.getElementById('fk-ly').hidden&&lyList().map(l=>l.n).join()==='Taktisches'),'Ebenen Phase '+await m.evaluate(()=>lyList().map(l=>l.n).join()));
await C('#fk-ly');await C('#ly-pop [data-lye]');await m.waitForTimeout(300);ok(await m.evaluate(()=>document.querySelector('#fk .leaflet-ly0-pane').style.display===''),'Ebene Taktisches ein');await C('#fk-ly');
await m.evaluate(()=>{const R=D.uebung[0];apSwap(R.ph[0].ly);D.linien.push(NEW({id:'Lp1',typ:'linie',pts:[[46.95,7.44],[46.96,7.45]]}));apUnswap();});
await C('#view [data-ukc="kpadd|vz"]');await m.waitForTimeout(100);await m.fill('#view .uk-kp textarea[data-ukf$=".k"]','Feuer eröffnet');
await C('#view [data-ukc="phadd|"]');await m.waitForTimeout(300);ok(await m.evaluate(()=>{const R=D.uebung[0];return R.ph.length===2&&D.aplin.some(x=>x.apv===R.ph[1].ly)&&R.ph[0].kp[0].k==='Feuer eröffnet'}),'Phase +');
await m.locator('#view [data-ukc^="phdel|"]').last().click();ok(await m.evaluate(()=>D.uebung[0].ph.length===1),'Phase -');
await C('#view [data-ukc="r|4"]');await m.waitForTimeout(500);const n4=await m.evaluate(()=>document.querySelector('#view .ap-pn em').textContent);ok(/\/\d/.test(n4),'Rapport');
for(let i=0;i<8;i++){await C('#view [data-ukc="p|1"]');await m.waitForTimeout(80);}ok(await m.evaluate(()=>/Entwicklung/.test(document.querySelector('.ap-ph b').textContent)&&!!document.querySelector('.uk-kpr')),'Rapport Phase '+await m.evaluate(()=>document.querySelector('.ap-ph b').textContent+document.querySelector('.ap-pn em').textContent));
await C('#view [data-ukc="r|5"]');await m.waitForTimeout(300);ok(await m.evaluate(()=>/Übung/.test(document.querySelector('.ap-ph b').textContent)),'Einführung');
for(let i=0;i<6;i++){await m.keyboard.press('ArrowRight');await m.waitForTimeout(60);}ok(await m.evaluate(()=>/Ausgangslage/.test(document.querySelector('.ap-ph b').textContent)),'Einführung Ende '+await m.evaluate(()=>document.querySelector('.ap-ph b').textContent));
for(const r of [1,2,3,4]){await m.click('#view [data-ukc="r|'+r+'"]');await m.waitForTimeout(300);ok(await m.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Breite '+vp.width+' Reiter '+r);}
console.log(vp.width,'ok');}
await b.close()})();
