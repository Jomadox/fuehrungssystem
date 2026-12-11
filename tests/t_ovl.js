// Status: keine überlappenden Felder und Fenster (PC und Handy): Soldatenzeile, Mittel-Panel, Ringe, Gruppen, Abwesenheit, Einstellungen
const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,t)=>{console.log((c?'ok ':'NOK ')+t);if(!c)bad++;};
const chk=()=>{const vis=e=>{if(!e.getClientRects().length)return false;const c=getComputedStyle(e);return c.visibility!=='hidden'&&c.display!=='none'&&+c.opacity>0;};
 const out=[];const pair=(sel,lbl)=>document.querySelectorAll(sel).forEach(box=>{const K=[...box.children].filter(e=>vis(e)&&getComputedStyle(e).position!=='absolute'&&getComputedStyle(e).position!=='fixed'&&!e.matches('datalist,.eg-grip'));
  for(let i=0;i<K.length;i++)for(let j=i+1;j<K.length;j++){const a=K[i].getBoundingClientRect(),c=K[j].getBoundingClientRect();const ox=Math.min(a.right,c.right)-Math.max(a.left,c.left),oy=Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top);if(ox>2&&oy>2&&a.width&&c.width)out.push(lbl+': '+(K[i].className||K[i].tagName)+' × '+(K[j].className||K[j].tagName));}});
 pair('.gm-r.gm-s','Zeile');pair('.gm-h.gm-s','Kopf');pair('.pm-pan','Mittel');pair('.pm-hw','Waffe');pair('.pm-zs','Zusatz');pair('.rg-row','Ringe');pair('.gr-list','Gruppen');pair('.gk-det','Gruppe');pair('.gr-h','Gruppenkopf');pair('.zug-card .zh','Zugkopf');pair('.mx-head','Kopf');pair('.kdo-c .zh','Kdo');pair('.gm-gsb','Gesundheit');
 const vw=innerWidth,vh=innerHeight;['#ab-pop','#sheet','.pg-set'].forEach(s=>{const e=document.querySelector(s);if(e&&vis(e)){const r=e.getBoundingClientRect();if(r.left<-1||r.right>vw+1)out.push(s+' ragt seitlich hinaus');}});
 if(document.documentElement.scrollWidth>vw+1)out.push('Querlauf');return out;};
for(const [w,h] of [[1400,850],[1024,768],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>{bad++;console.log('PERR',e.message)});
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('kp');D=demoData();touch();render()});await m.waitForTimeout(400);
await m.click('#fk-ftabs [data-ft="kraft"]');await m.waitForTimeout(500);
let r=await m.evaluate(chk);ok(!r.length,w+' Übersicht '+r.slice(0,4).join('; '));
const z=await m.evaluate(()=>D.zuege[0]),g=z.gruppen[0].id,pid=await m.evaluate(g=>D.personen.find(p=>p.gruppeId===g).id,g);
await m.evaluate(([z,g,pid])=>{ui.zkOpen={[z]:true};ui.gkOpen={[g]:true};ui.miOpen={[pid]:true};ui.stM={z,g};render()},[z.id,g,pid]);await m.waitForTimeout(400);
r=await m.evaluate(chk);ok(!r.length,w+' Zug, Gruppe, Mittel offen '+r.slice(0,4).join('; '));
await m.click(`[data-egp="${pid}"] .ab-b`);await m.waitForTimeout(300);r=await m.evaluate(chk);
ok(!r.length&&await m.evaluate(()=>{const p=document.getElementById('ab-pop');if(!p)return false;const r=p.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1}),w+' Abwesenheit im Bild '+r.slice(0,4).join('; '));
await m.keyboard.press('Escape');await m.mouse.click(3,h-3);await m.waitForTimeout(200);
if(await m.isVisible('#fk-gear')){await m.click('#fk-gear');await m.waitForTimeout(400);r=await m.evaluate(chk);ok(!r.length,w+' Einstellungen '+r.slice(0,4).join('; '));}
await m.close();}
await b.close();if(bad){console.log('Error',bad);process.exit(1)}})();
