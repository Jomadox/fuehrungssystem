const {chromium,devices}=require('./pw');
(async()=>{const b=await chromium.launch();const errs=[];let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('FEHLER',m)}};
for (const [n,o] of [['pc',{viewport:{width:1400,height:850}}],['m',devices['iPhone 13']]]){
const ctx=await b.newContext(o);const m=await ctx.newPage();m.on('pageerror',e=>errs.push(n+': '+e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));
await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(500);
const id=await m.evaluate(()=>{const t=D.termine.find(x=>x.kategorie==='Rapport'&&/Kaderrapport/.test(x.taetigkeit));t.res='KR';
 // Kompetenzen: Woche des Rapports und eine frühere Woche mit Restanz
 D.meta.lwStart=addDays(t.datum,-8);const L=STOFF();const A=(dd,k)=>D.termine.push(NEW({id:'kw'+uid(),datum:addDays(D.meta.lwStart,dd),von:'06:00',bis:'06:30',element:D.zuege[0].id,kategorie:'Ausbildung',kompetenzen:k,taetigkeit:''}));A(8,L[0].nr);A(1,L[1].nr+', '+L[2].nr);KK_WM=null;
 const z=D.zuege[0],ps=z.gruppen.flatMap(g=>D.personen.filter(p=>p.gruppeId===g.id));ps.forEach(p=>lwSet(p.id,L[2].nr,'ok'));touch();return t.id});
await m.evaluate(id=>__fkT.openTermin(null,id),id);await m.waitForTimeout(400);
ok(await m.evaluate(()=>!!document.querySelector('#fk-tm [data-rpopen]')&&!document.querySelector('#fk-tm [data-trop]')),n+' KR-Knopf');
await m.click('#fk-tm [data-rpopen]');await m.waitForTimeout(500);
const s=await m.evaluate(()=>({tab:currentTab,full:document.body.classList.contains('fk-full'),tabs:[...document.querySelectorAll('#view [data-krr]')].map(b=>b.title),subs:document.querySelectorAll('#view [data-krz]').length,palf:[...document.querySelectorAll('#view .kr-s h3')].map(h=>h.textContent).join(','),meld:!!document.querySelector('#view .kr-s .lm-c'),ring:!!document.querySelector('#view .kr-s .lst-b'),k:[...document.querySelectorAll('#view .kr-k li')].map(l=>l.querySelector('.kr-kw').textContent+(l.classList.contains('rest')?'r':'')).join(',')}));
console.log(n,JSON.stringify(s));ok(s.tab==='rapport'&&s.full,n+' Vollbild');ok(s.tabs.length===4&&/^T\+1 /.test(s.tabs[1]),n+' Reiter');ok(s.subs===await m.evaluate(()=>D.zuege.length),n+' Züge');ok(s.palf==='PPersonelles,AAusbildung,LLogistik,FFührung',n+' PALF');ok(!s.meld&&s.ring,n+' ohne Meldung, mit Status');ok(s.k==='W2,W1r',n+' Kompetenzen '+s.k);
await m.fill('#view .kr-s:nth-child(4) textarea','Absprache Zfhr');await m.waitForTimeout(300);
await m.click('#view [data-krz]:nth-child(2)');await m.waitForTimeout(300);
ok(await m.evaluate(()=>document.querySelector('#view [data-krz]:nth-child(1)').classList.contains('dn')&&document.querySelector('#view [data-krz]:nth-child(2)').classList.contains('on')),n+' Zugwechsel');
const ov=await m.evaluate(()=>[...document.querySelectorAll('#view .kr-s')].filter(e=>e.getBoundingClientRect().right>document.documentElement.clientWidth+1).length);ok(ov===0,n+' zu breit');
await m.click('#view [data-krr="1"]');await m.waitForTimeout(300);
const d=await m.evaluate(id=>{const t=D.termine.find(x=>x.id===id),d=addDays(t.datum,1);return {h:document.querySelector('#view .kr-dh b').textContent,want:fmtDay(d),ev:document.querySelectorAll('#view .kr-ev').length,soll:dayItems(d).length}},id);console.log(n,JSON.stringify(d));ok(d.h===d.want&&d.ev===d.soll,n+' T+1');
await m.fill('#view textarea[data-krn="T1"]','Wetter beachten');await m.waitForTimeout(300);
const r=await m.evaluate(id=>JSON.stringify(D.termine.find(x=>x.id===id).krn),id);console.log(n,r);ok(/Absprache Zfhr/.test(r)&&/"T1":"Wetter beachten"/.test(r),n+' Notizen');
await m.click('#fk-ftabs [data-ft="karte"]');await m.waitForTimeout(400);ok(await m.evaluate(()=>currentTab==='pend'),n+' zurück zur Karte');
}
console.log('Fehler',errs);await b.close();process.exit(bad||errs.length?1:0);})();
