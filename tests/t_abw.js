// Abwesenheit (Urlaub/Krank mit Zeitraum) im Status: wirkt auf ef/best, Personal, Leistungen; Bedienung über Symbol + Bereichskalender
const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,t)=>{console.log((c?'ok  ':'FEHL ')+t);if(!c)bad++;};
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));
const r=await m.evaluate(()=>{setRole('bm');D=demoData();touch();const z=D.zuege[0],g=z.gruppen[0],ps=D.personen.filter(p=>p.gruppeId===g.id);ps.forEach(p=>p.status='einsatzfähig');
 const e0=grStatus(g.id).ef,a0=lstEval('gr',g.id).A.ef,td=isoDay(new Date());
 ps[1].abw={a:'K',von:addDays(td,-1),bis:addDays(td,2)};ps[2].abw={a:'U',von:addDays(td,3),bis:addDays(td,5)};_lstC.clear();
 const s=grStatus(g.id),A=lstEval('gr',g.id).A;return {e0,a0,ef:s.ef,abw:s.abw,aef:A.ef,best:s.best,zid:z.id,gid:g.id,pid:ps[3].id,meld:lstMeld(g.name,lstEval('gr',g.id))};});
ok(r.ef===r.e0-1&&r.abw===1,w+' grStatus ef '+r.e0+'→'+r.ef+', abw '+r.abw);ok(r.aef===r.a0-1,w+' Leistung/Personal ef '+r.a0+'→'+r.aef);ok(/Lage Blau: /.test(r.meld)&&r.meld.includes((r.aef)+'/'+r.best),w+' Meldung '+r.aef+'/'+r.best);
// Bedienung
await m.evaluate(r=>{currentTab='verband';ui.glMode='status';ui.zkOpen={[r.zid]:true};ui.gkOpen={[r.gid]:true};ui.miOpen={[r.pid]:true};ui.stM={z:r.zid,g:r.gid,p:r.pid};render();},r);
if(w<600) await m.evaluate(()=>{});
const sel='[data-abk="'+r.pid+'"]';await m.waitForSelector(sel,{state:'attached'});
await m.evaluate(s=>{const e=document.querySelector(s);e.scrollIntoView({block:'center'})},sel);await m.click(sel);
ok(await m.isVisible('#ab-pop')&&await m.evaluate(()=>{const r=document.getElementById('ab-pop').getBoundingClientRect();return document.getElementById('ab-pop').contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))}),w+' Fenster offen und zuoberst');
await m.click('#ab-pop [data-aba="U"]');
const td=await m.evaluate(()=>isoDay(new Date())),bis=await m.evaluate(t=>addDays(t,4),td);
if(bis.slice(0,7)!==td.slice(0,7)) await m.click('#ab-pop [data-abm="1"]');
await m.click('#ab-pop [data-abd="'+bis+'"]');
const q=await m.evaluate(id=>{const p=D.personen.find(x=>x.id===id);return {abw:p.abw,st:pSt(p),btn:document.querySelector('[data-abk="'+id+'"]').className}},r.pid);
ok(q.abw&&q.abw.a==='U'&&q.abw.von===td&&q.abw.bis===bis&&q.st==='abwesend',w+' Urlaub '+JSON.stringify(q.abw)+' '+q.st);ok(/\bon\b/.test(q.btn),w+' Symbol aktiv');
await m.click('#ab-pop [data-ab0]');ok(await m.evaluate(id=>!D.personen.find(x=>x.id===id).abw&&!document.getElementById('ab-pop'),r.pid),w+' entfernt, Fenster zu');
await m.click(sel);await m.mouse.click(5,h-5);ok(!(await m.isVisible('#ab-pop')),w+' Klick daneben schliesst');
}
await b.close();if(bad)process.exitCode=1;})();
