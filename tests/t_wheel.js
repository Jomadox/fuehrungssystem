// Mausrad über Auswahl (11.12.2026): Auswahlfeld, Vorschlagsfeld und Knopfgruppe wechseln den Wert, Seite scrollt nicht; Reiterleiste und übrige Flächen unverändert
const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,t)=>{console.log((c?'ok ':'NOK ')+t);if(!c)bad++;};
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('kp');D=demoData();touch();render()});await m.waitForTimeout(400);
const ov=async S=>{await m.locator(S).first().scrollIntoViewIfNeeded();const r=await m.locator(S).first().boundingBox();await m.mouse.move(r.x+r.width/2,r.y+r.height/2);};
const scr=()=>m.evaluate(()=>{let s=0;document.querySelectorAll('*').forEach(e=>s+=e.scrollTop);return s+scrollY});
const wh=async(d)=>{await m.mouse.wheel(0,d);await m.waitForTimeout(250)};
await m.click('#fk-ftabs [data-ft="kraft"]');await m.waitForTimeout(500);
await m.evaluate(()=>{ui.zkOpen={};D.zuege.forEach(z=>ui.zkOpen[z.id]=true);ui.statZug=null;ui.stM={z:D.zuege[0].id,g:D.zuege[0].gruppen[0].id};ui.glEd=true;render()});await m.waitForTimeout(300);
const id=await m.evaluate(()=>D.personen.find(p=>p.gruppeId===D.zuege[0].gruppen[0].id).id), R=`[data-egp="${id}"]`;
await ov(R+' .gm-gsb button.on');let s0=await scr();const st0=await m.evaluate(id=>D.personen.find(p=>p.id===id).status,id);
await wh(100);const st1=await m.evaluate(id=>D.personen.find(p=>p.id===id).status,id);
ok(st1!==st0&&await scr()===s0,w+' Gesundheit per Rad gewechselt ('+st0+' → '+st1+'), Seite steht');
await wh(-100);ok(await m.evaluate(id=>D.personen.find(p=>p.id===id).status,id)===st0,w+' Rad zurück = vorheriger Wert');
await m.evaluate(id=>{D.personen.find(p=>p.id===id).funktion='';render()},id);await m.waitForTimeout(200);
await ov(R+' select.gm-fn');await wh(100);await wh(100);
ok(await m.evaluate(id=>D.personen.find(p=>p.id===id).funktion,id)==='TRP C',w+' Funktion per Rad aus der Auswahl');
const tg=await m.evaluate(id=>!!(ui.miOpen||{})[id],id);await ov(R+' .ab-b');await wh(100);
ok(await m.evaluate(id=>!!(ui.miOpen||{})[id],id)===tg&&!(await m.isVisible('#ab-pop')),w+' gemischte Knopfzeile reagiert nicht');
await m.evaluate(()=>kkOpen({}));await m.waitForTimeout(600);
if(await m.locator('.kk-wk button.on').count()){const a=await m.locator('.kk-wk button.on').textContent();await ov('.kk-wk button.on');await wh(100);await m.waitForTimeout(200);
 const a2=await m.locator('.kk-wk button.on').textContent();ok(+a2===+a+1,w+' Wochenknöpfe per Rad: '+a+' → '+a2);}else ok(true,w+' (keine Wochenknöpfe sichtbar)');
if(await m.evaluate(()=>document.getElementById('fk-ftabs').classList.contains('mn')))await m.click('#fk-ftabs .ft-mn');const ft=await m.evaluate(()=>(document.querySelector('#fk-ftabs .on')||{}).dataset.ft);await ov('#fk-ftabs .on');await wh(100);
ok(await m.evaluate(()=>(document.querySelector('#fk-ftabs .on')||{}).dataset.ft)===ft,w+' Reiterleiste bleibt');
ok(await m.evaluate(()=>{const e=new WheelEvent('wheel',{deltaY:100,bubbles:true,cancelable:true});document.body.dispatchEvent(e);return !e.defaultPrevented}),w+' übrige Flächen scrollen normal');
await m.close();}
await b.close();if(bad){console.log('Error',bad);process.exit(1)}})();
