// Stoffplan als Stufenbaum (Joshua 11.12.2026): Katalog aus Word, Stufen K0 > K1–K5 > K6–K13, Subkompetenzen mit Reihenfolge, Bearbeiten/Einfügen/Verbinden/Löschen, Stand je Sdt, Umstellung alter Ids (PC und Handy)
const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];const ok=(c,t)=>{if(!c){errs.push('FAIL '+t);console.log('FAIL',t)}};
const ck=(m,s)=>m.evaluate(s=>{const e=document.querySelector(s);e.dispatchEvent(new MouseEvent('click',{bubbles:true}))},s).then(()=>m.waitForTimeout(150));
const pd=(m,s)=>m.evaluate(s=>{const e=document.querySelector(s);e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));e.dispatchEvent(new MouseEvent('click',{bubbles:true}))},s).then(()=>m.waitForTimeout(150));
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h},hasTouch:w<700})).newPage();m.on('pageerror',e=>errs.push(e.message));m.on('dialog',d=>d.accept());
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(500);
await m.evaluate(()=>kkOpen({}));await m.waitForTimeout(500);
ok(await m.evaluate(()=>!document.querySelector('#fk-ftabs [data-ft="komp"]')&&document.querySelector('#fk-ftabs [data-ft="kraft"]').matches('.on,[aria-current],.act')||!document.querySelector('#fk-ftabs [data-ft="komp"]')),'kein reiter');
// Katalog und Stufen
let r=await m.evaluate(()=>{const N=kkCat().N;return {top:kkCat().fam.length,cols:document.querySelectorAll('.sb-col').length,c:[...document.querySelectorAll('.sb-col')].map(c=>c.querySelectorAll(':scope>.sb-g').length).join(),cards:document.querySelectorAll('.sb-c').length,
 k5:N.K5.k.length,ch:N['K5.1'].nx.join()==='K5.2'&&N['K5.9'].pre.join()==='K5.8',k1:N.K1.k.every(x=>!N[x].pre.length),san:N['K1.6.2'].pre.join(),llm:N['K10.1.2'].nx.join(),rgw:N['K9.2.3'].nx.join(),hw:N['K8.1'].nx.join()+'/'+N['K8.2'].nx.join(),kz:N.K3.k.slice(1).every((x,i)=>N[x].pre.join()===N.K3.k[i]),hw2:(()=>{const d={meta:{spV:1,sp:{n:[{i:'K8',t:'x',p:''},{i:'K8.1',t:'a',p:'K8'},{i:'K8.2',t:'b',p:'K8'},{i:'K8.3',t:'c',p:'K8'}],e:[]}}};spMig2(d);return d.meta.sp.e.join(';')})(),gwa:N.K7.k.length,
 top6:N.K6.pre.length,leaves:STOFF().length,paths:document.querySelectorAll('.sb-e path').length,ow:document.documentElement.scrollWidth>innerWidth+2}});
if(w>700){const f=await m.evaluate(()=>[document.documentElement.scrollHeight<=innerHeight+1,document.documentElement.scrollWidth<=innerWidth+1,(()=>{const a=document.querySelector('.sb').getBoundingClientRect(),b=document.querySelector('.sb-in').getBoundingClientRect();return Math.abs((a.left+a.right)/2-(b.left+b.right)/2)<3&&b.bottom<=innerHeight})()]);ok(f.every(Boolean),'ohne scrollen zentriert '+f);}
console.log(w,r);ok(r.top===14&&r.cols===3&&r.c==='1,5,8'&&r.cards===21&&r.k5===9&&r.ch&&r.k1&&r.san==='K1.6.1'&&r.llm==='K10.1.3,K10.1.4'&&r.rgw==='K9.2.4'&&r.hw==='K8.2/K8.3'&&r.kz&&r.hw2==='K8.1,K8.2;K8.2,K8.3'&&r.gwa===1&&r.top6===5&&!r.ow&&r.paths>=3,'katalog');
// Kompetenz antippen = Subkompetenzen in Schichten (Kette mit Pfeilen, freie als Gruppe)
await ck(m,'.sb [data-kkn="K5"]');r=await m.evaluate(()=>[document.querySelectorAll('.kk-inf .sb-ly').length,document.querySelectorAll('.kk-inf .sb-ar').length,document.querySelectorAll('.sb-e .on path').length]);console.log('k5',r);ok(r[0]===9&&r[1]===8&&r[2]>=1,'kette');
await ck(m,'.sb [data-kkn="K12"]');ok(await m.evaluate(()=>document.querySelectorAll('.kk-inf .sb-ly').length===1&&document.querySelectorAll('.kk-inf .sb-ly.set .sb-r').length===2),'frei');
await ck(m,'.sb [data-kkn="K10.1"]');ok(await m.evaluate(()=>document.querySelectorAll('.kk-inf .sb-ly').length===3&&document.querySelectorAll('.kk-inf .sb-ly.set .sb-r').length===2),'gemischt');
// Blatt: Verbände mit erfüllt/fehlt
await ck(m,'.kk-inf [data-kkn="K10.1.2"]');r=await m.evaluate(()=>[ui.kkSel,document.querySelectorAll('.kk-inf .kk-vu').length]);ok(r[0]==='K10.1.2'&&r[1]===4,'blatt '+r);
await ck(m,'.kk-bk');ok(await m.evaluate(()=>ui.kkSel==='K10.1'),'zurück');await ck(m,'[data-kksel]');ok(await m.evaluate(()=>!ui.kkSel&&!document.querySelector('.kk-inf')),'zu');
// Verband wählen über Kopf
await ck(m,'[data-kkvb]');r=await m.evaluate(()=>[document.querySelectorAll('.kk-vb .kk-sg').length,!!document.querySelector('.kk-vb .kk-up')]);ok(r[0]===4&&!r[1],'vb popup '+r);
await m.evaluate(()=>document.querySelectorAll('.kk-vb .kk-sg')[1].click());await m.waitForTimeout(300);ok(await m.evaluate(()=>!!ui.akM.z&&!document.querySelector('.kk-vb')),'vb gewählt');
await ck(m,'[data-kkvb]');await m.evaluate(()=>document.querySelector('.kk-vb .kk-up').click());await m.waitForTimeout(300);ok(await m.evaluate(()=>!ui.akM.z),'vb kp');
// Wochen aus Ausbildungsterminen (keine Zuteilung im Baum)
await m.evaluate(()=>{D.meta.lwStart=lwMon();const d=new Date();d.setDate(d.getDate()+7);D.termine=D.termine.filter(t=>t.kategorie!=='Ausbildung');D.termine.push(NEW({id:'tw2',datum:isoDay(d),von:'08:00',bis:'09:00',element:D.zuege[0].id,kategorie:'Ausbildung',kompetenzen:'K2',taetigkeit:''}));KK_WM=null;touch();render()});await m.waitForTimeout(200);
r=await m.evaluate(()=>[kkLeaves('K2').every(x=>kkWo(x)===2),kkWo('K3.1')]);ok(r[0]&&r[1]===0,'woche aus termin '+r);
ok(await m.evaluate(()=>!document.querySelector('[data-kkw]')&&!document.querySelector('.sb-c.off')),'keine wochenwahl');
// Bearbeiten: umbenennen, einfügen (Kette neu verbunden), verbinden/lösen, neue Kompetenz, löschen
await ck(m,'[data-kked]');await m.evaluate(()=>{ui.kkSel=null;render()});await ck(m,'.sb [data-kkn="K2"]');await m.fill('[data-kktx]','Bewegen im Gelände');await m.dispatchEvent('[data-kktx]','change');await m.waitForTimeout(250);
ok(await m.evaluate(()=>kkCat().N.K2.t==='Bewegen im Gelände'&&D.meta.sp&&document.querySelector('.sb [data-kkn="K2"]').textContent.includes('Bewegen im Gelände')),'umbenennen');
await ck(m,'[data-kkins="K2.2"]');r=await m.evaluate(()=>{const N=kkCat().N,n=ui.kkSel;return [n&&n[0]==='n',N['K2.2'].nx.join()===n,N[n]&&N[n].nx.join(),N[n]&&N[n].p,document.activeElement&&document.activeElement.dataset.kktx===n]});console.log('ins',r);ok(r[0]&&r[1]&&r[2]==='K2.3'&&r[3]==='K2'&&r[4],'einfügen');
await m.fill('[data-kktx]','Orientieren bei Nacht');await m.press('[data-kktx]','Enter');await m.waitForTimeout(250);const nid=await m.evaluate(()=>ui.kkSel);ok(await m.evaluate(n=>kkCat().N[n].t==='Orientieren bei Nacht',nid),'neu benannt');
await ck(m,'.kk-bk');ok(await m.evaluate(()=>ui.kkSel==='K2'&&document.querySelectorAll('.kk-inf .sb-ly').length===5),'5 schichten');
await ck(m,'[data-kklk]');await ck(m,'.kk-inf [data-kkn="K2.1"]');ok(await m.evaluate(()=>ui.kkA==='K2.1'&&ui.kkSel==='K2'&&!!document.querySelector('.sb-r.arm')),'scharf');
await ck(m,'.kk-inf [data-kkn="K2.2"]');ok(await m.evaluate(()=>!kkCat().N['K2.1'].nx.length&&!ui.kkA&&document.querySelectorAll('.kk-inf .sb-ly').length===4),'lösen');
await ck(m,'.kk-inf [data-kkn="K2.4"]');await ck(m,'.kk-inf [data-kkn="K2.1"]');ok(await m.evaluate(()=>kkCat().N['K2.4'].nx.join()==='K2.1'),'verbinden');
await ck(m,'.kk-inf [data-kkn="K2.1"]');await ck(m,'.kk-inf [data-kkn="K2.2"]');ok(await m.evaluate(()=>!kkCat().N['K2.1'].nx.includes('K2.2')),'kein kreis');
await ck(m,'.sb [data-kkn="K0"]');await ck(m,'.sb [data-kkn="K1"]');ok(await m.evaluate(()=>!kkCat().N.K0.nx.includes('K1')&&kkCat().N.K1.pre.length===0),'stufe lösen');
await ck(m,'.sb [data-kkn="K0"]');await ck(m,'.sb [data-kkn="K1"]');ok(await m.evaluate(()=>kkCat().N.K0.nx.includes('K1')),'stufe verbinden');await ck(m,'[data-kklk]');
await ck(m,'[data-kksel]');await m.fill('[data-kkni]','Fahrzeug');await m.press('[data-kkni]','Enter');await m.waitForTimeout(250);r=await m.evaluate(()=>[kkCat().fam.length,ui.kkSel&&kkCat().N[ui.kkSel].t,document.querySelectorAll('.sb-col').length]);ok(r[0]===15&&r[1]==='Fahrzeug'&&r[2]===3,'neue kompetenz '+r);
await m.fill('[data-kkni]','Fahrschule');await m.press('[data-kkni]','Enter');await m.waitForTimeout(250);ok(await m.evaluate(()=>kkCat().N[ui.kkSel].k.length===1&&STOFF().some(o=>o.titel.includes('Fahrschule'))),'sub dazu');
await ck(m,'[data-kkdel]');ok(await m.evaluate(()=>kkCat().fam.length===14&&!ui.kkSel),'löschen');
await ck(m,'.sb [data-kkn="K2"]');await ck(m,`.kk-inf [data-kkn="${nid}"]`);await ck(m,'[data-kkdel]');ok(await m.evaluate(n=>!kkCat().N[n]&&ui.kkSel==='K2'&&kkCat().N['K2.2'].nx.join()==='K2.3',nid),'löschen verbindet neu');
// Pflicht je Funktion
await ck(m,'.sb [data-kkn="K9.1"]');r=await m.evaluate(()=>[kkFnOf('K9.1.2').join(),document.querySelectorAll('.kk-fb.on').length]);ok(r[0]==='LMG'&&r[1]===1,'fn vorgabe '+r);await ck(m,'[data-kked]');
// Sdt: Punkte, nächste offene rot, zweimal antippen, Regler
await m.evaluate(()=>{const p=D.personen.find(x=>!noAusb(x)&&!x.funktion);D.ausb=D.ausb.filter(r=>r.pid!==p.id);kkSet(p.id,'K0','ok');kkOpen({p:p.id,sel:'K2'})});await m.waitForTimeout(300);
r=await m.evaluate(()=>[!!ui.akM.p,document.querySelectorAll('.kk-inf .sb-d').length,document.querySelectorAll('.kk-inf .sb-d.nx').length,currentTab]);console.log('sdt',r);ok(r[0]&&r[1]===4&&r[2]===1&&r[3]==='ausbildung','sdt punkte');
await ck(m,'.kk-inf [data-kkt="K2.1"]');r=await m.evaluate(()=>[ausbGet(ui.akM.p,'K2.1'),document.querySelectorAll('.kk-inf .sb-d.ok').length,document.querySelector('.kk-inf .sb-d.nx').getAttribute('data-kkt')]);ok(r[0]==='ok'&&r[1]===1&&r[2]==='K2.2','abhaken '+r);
await pd(m,'.sb [data-kkn="K3"]');await pd(m,'.sb [data-kkn="K3"]');await m.waitForTimeout(200);ok(await m.evaluate(()=>kkHas(ui.akM.p,'K3')&&kkLeaves('K3').every(x=>ausbGet(ui.akM.p,x)==='ok')),'doppeltipp');
ok(await m.evaluate(()=>!kkSpez(ui.akM.p).length),'spez leer');await m.evaluate(()=>{kkSet(ui.akM.p,'K9.2','ok');D.ausb.filter(r=>r.pid===ui.akM.p&&r.thema.startsWith('K9.2')).length||kkLeaves('K9.2').forEach(x=>lwSet(ui.akM.p,x,'ok'))});ok(await m.evaluate(()=>kkSpez(ui.akM.p).join()==='RGW'),'spez rgw');
r=await m.evaluate(()=>{const p=ui.akM.p;kkLeaves('K9.1').forEach(x=>lwSet(p,x,'ok'));kkLeaves('K9.5').forEach(x=>lwSet(p,x,'ok'));ui.kkSel='K9';render();return [kkLeaves('K9.1').some(x=>ausbGet(p,x)==='ok'),kkHas(p,'K9.5'),kkSpez(p).join(),!!document.querySelector('.sb [data-kkn="K9.1"].lck'),!document.querySelector('.sb [data-kkn="K9.2"].lck'),!document.querySelector('.sb [data-kkn="K9.5"].lck')]});console.log('eine spez',r);ok(!r[0]&&r[1]&&r[2]==='RGW,FAHRER'&&r[3]&&r[4]&&r[5],'nur eine spez');
r=await m.evaluate(()=>{const p=ui.akM.p;kkLeaves('K9.2').forEach(x=>lwSet(p,x,''));kkLeaves('K9.1').forEach(x=>lwSet(p,x,'ok'));return kkSpez(p).join()});ok(r==='LMG,FAHRER','spez gewechselt '+r);
}
// Umstellung alter Ids (Kreis 10.12.) und Zfhr ohne Bearbeiten
{const m=await (await b.newContext({viewport:{width:1400,height:850}})).newPage();m.on('pageerror',e=>errs.push(e.message));await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));
const r=await m.evaluate(()=>{const d=demoData();delete d.meta.spV;const p=d.personen.find(x=>!noAusb(x));const A=(th,st)=>d.ausb.push({id:'ab|'+p.id+'|'+th,pid:p.id,thema:th,st});
 d.ausb=d.ausb.filter(r=>r.pid!==p.id);A('1.2.1','ok');A('1.3.8','ok');A('1.3.9','ok');A('1.3.5.1','ok');A('1.3.5.2','ok');A('1.5.5.2','ok');d.meta.kkWo={'1.2.1':3};d.meta.kkFn={'1.5.2':['RGW','LMG']};d.meta.kkNeu=[{id:'nx1',p:'1.2',t:'Eigene'}];d.meta.kkTxt={'1.2':'X'};
 d.termine.push({id:'tq',kategorie:'Ausbildung',kompetenzen:'1.2.1, 1.3.3.1',datum:'2026-12-11',von:'08:00',bis:'09:00'});const x=migrate(d);D=x;touch();
 return [ausbGet(p.id,'K2.1'),ausbGet(p.id,'K5.9'),ausbGet(p.id,'K7.1'),ausbGet(p.id,'K9.5.2'),x.meta.kkWo['K2.1'],x.meta.kkFn['K9.2'].join(),kkCat().N.nx1&&kkCat().N.nx1.p,!x.meta.kkTxt&&!x.meta.kkNeu,x.termine.find(t=>t.id==='tq').kompetenzen,x.ausb.some(r=>/^\d/.test(r.thema))]});
console.log('mig',r);ok(r[0]==='ok'&&r[1]==='ok'&&r[2]===''&&r[3]==='ok'&&r[4]===3&&r[5]==='RGW,LMG'&&r[6]==='K2'&&r[7]&&r[8]==='K2.1, K5.4'&&!r[9],'umstellung');
await m.evaluate(()=>{D=demoData();setRole(D.zuege[1].id);touch();currentTab='ausbildung';ui.akM={};render()});await m.waitForTimeout(400);await ck(m,'.sb [data-kkn="K2"]');
const z=await m.evaluate(()=>[document.querySelectorAll('.sb-c').length,!!document.querySelector('[data-kked]'),!!document.querySelector('[data-kkfn]'),!!document.querySelector('[data-kkni],[data-kktx],[data-kkins]')]);console.log('zfhr',z);ok(z[0]===21&&!z[1]&&!z[2]&&!z[3],'zfhr');}
console.log(errs);if(errs.length)process.exit(1);await b.close()})();
