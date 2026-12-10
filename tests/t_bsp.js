// Beispieldaten: Umschalter in den Einstellungen, eigene Daten bleiben erhalten (PC und Handy)
const {chromium,devices}=require('./pw');const F='file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html');
(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('FEHLER',m);}};
for(const o of [{viewport:{width:1400,height:850}},devices['iPhone 13']]){const n=o.viewport.width>700?'PC':'Handy';const g=await (await b.newContext(o)).newPage();
 await g.goto(F);await g.waitForTimeout(700);
 await g.evaluate(()=>{D.meta.verband='EIGEN';touch();});await g.waitForTimeout(400);
 const own=await g.evaluate(()=>[D.termine.length,D.zuege.length]);
 await g.evaluate(()=>{const s=document.getElementById('fk-set')||[...document.querySelectorAll('#fk button')].find(b=>/Einstellungen/.test(b.title));s.click();});await g.waitForTimeout(400);
 ok(await g.locator('#set-bsp').count()===1,n+' Knopf');
 await Promise.all([g.waitForNavigation(),g.click('#set-bsp')]);await g.waitForTimeout(900);
 const r=await g.evaluate(()=>{const fn=new Set(D.personen.map(p=>p.funktion));const ap=(D.befehle||[]).filter(x=>x.ap);
  return {bsp:BSP,cls:document.documentElement.classList.contains('bsp'),v:D.meta.verband,z:D.zuege.map(z=>z.name).join(),fn:[...fn].join(),t:D.termine.length,kr:D.termine.filter(t=>t.res==='KR'&&t.trakt&&t.trakt.length).length,
   ein:D.termine.filter(t=>t.kategorie==='Einsatz').length,apFin:ap.filter(x=>x.ap.fin).length,ap:ap.length,apSub:D.termine.filter(t=>t.apsrc).length,ausb:D.ausb.length,wo:Object.keys(D.meta.kkWo||{}).length,
   fz:Object.values(D.systeme).filter(s=>s.fz&&s.fz.length).length,lage:D.lage.length,wk:D.termine.filter(t=>t.datum>=mondayOf(isoDay(new Date()))).length};});
 console.log(n,JSON.stringify(r));
 ok(r.bsp&&r.cls,n+' Modus');ok(r.v!=='EIGEN',n+' eigene Daten nicht geladen');ok(/BES/.test(r.fn)&&/FAHRER/.test(r.fn)&&/DRO/.test(r.fn),n+' Funktionen');
 ok(r.kr>=2&&r.ein>=2&&r.apFin===1&&r.ap===2&&r.apSub>=3,n+' Rapporte/Einsatz/AP');ok(r.ausb>500&&r.wo>50,n+' Kompetenzen');ok(r.fz>10&&r.lage>=4,n+' Mittel/Lage');
 // Rolle wählen falls Dialog, dann Reiter durchklicken ohne Seitenfehler
 await g.evaluate(()=>{const x=document.querySelector('[data-setrole="kp"]');if(x)x.click();});await g.waitForTimeout(300);
 for(const tab of ['termine','aktion']){await g.evaluate(t=>{if(t==='aktion'){const e=D.termine.find(x=>x.kategorie==='Einsatz'&&x.element==='kp');const s=document.createElement('span');s.dataset.apopen=e.id;document.body.appendChild(s);s.click();s.remove();}else{currentTab=t;render();}},tab);await g.waitForTimeout(400);}
 await g.evaluate(()=>{currentTab='pend';render();});await g.waitForTimeout(300);
 await g.evaluate(()=>{const s=document.getElementById('fk-set')||[...document.querySelectorAll('#fk button')].find(b=>/Einstellungen/.test(b.title));s.click();});await g.waitForTimeout(400);
 ok(await g.locator('#set-bsp.on').count()===1,n+' Knopf aktiv');
 await Promise.all([g.waitForNavigation(),g.click('#set-bsp')]);await g.waitForTimeout(800);
 const back=await g.evaluate(()=>[BSP,D.meta.verband,D.termine.length,D.zuege.length]);
 ok(!back[0]&&back[1]==='EIGEN'&&back[2]===own[0]&&back[3]===own[1],n+' eigene Daten zurück '+back);
}
console.log(bad?'FEHLER '+bad:'OK');if(bad)process.exitCode=1;await b.close();})();
