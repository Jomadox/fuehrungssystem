// Kompetenz als Kreis mit Kacheln (Stoffplan Inf): Ringe, Zoom, Wochen zuteilen, Pflicht je Funktion, neue Kompetenz, Sdt-Status (PC und Handy)
const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];const ok=(c,t)=>{if(!c){errs.push('FAIL '+t);console.log('FAIL',t)}};
const ck=(m,s)=>m.evaluate(s=>{const e=document.querySelector(s);e.dispatchEvent(new MouseEvent('click',{bubbles:true}))},s).then(()=>m.waitForTimeout(200));
const pd=(m,s)=>m.evaluate(s=>{const e=document.querySelector(s);e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));e.dispatchEvent(new MouseEvent('click',{bubbles:true}))},s).then(()=>m.waitForTimeout(150));
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h},hasTouch:w<700})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(500);
await m.click('#fk-ftabs [data-ft="komp"]');await m.waitForTimeout(500);
let r=await m.evaluate(()=>({t:document.querySelectorAll('.kk-t').length,n:kkCat().ids.length,l1:document.querySelectorAll('.kk-t.l1').length,l0:document.querySelectorAll('.kk-t.l0').length,x:document.querySelectorAll('.kk-x').length,ow:document.documentElement.scrollWidth>innerWidth+2,wk:document.querySelectorAll('.kk-wb').length,ed:!!document.querySelector('[data-kked]'),sv:document.querySelector('.kk-svg').getBoundingClientRect().width}));
console.log(w,r);ok(r.n===102&&r.t===102&&r.l1===5&&r.l0===5&&r.x===102&&!r.ow&&r.wk===8&&r.ed&&r.sv>300,'kreis');
// Familie heranzoomen, Mitte = zurück
await ck(m,'[data-kkn="1.3"]');let fz=await m.evaluate(()=>[document.querySelectorAll('.kk-t').length,document.querySelectorAll('.kk-inf .kk-li').length,!!document.querySelector('.kk-inf')]);console.log('liste',fz);ok(fz[0]===102&&fz[1]===9&&fz[2],'liste');
await ck(m,'.kk-inf [data-kkn="1.3.3"]');ok(await m.evaluate(()=>ui.kkSel==='1.3.3'&&document.querySelectorAll('.kk-inf .kk-li').length===6),'liste tiefer');
await ck(m,'.kk-inf [data-kkn="1.3.3.2"]');r=await m.evaluate(()=>[ui.kkSel,document.querySelectorAll('.kk-inf .kk-vu').length,document.querySelectorAll('.kk-inf .kk-cnt').length]);console.log('blatt',r);ok(r[0]==='1.3.3.2'&&r[1]===4&&r[2]===4,'blatt verbände');
await m.evaluate(()=>document.querySelectorAll('.kk-inf .kk-vu')[1].click());await m.waitForTimeout(300);r=await m.evaluate(()=>[ui.kkSel,!!ui.akM.z,document.querySelectorAll('.kk-inf .kk-vu').length]);console.log('zug',r);ok(r[0]==='1.3.3.2'&&r[1]&&r[2]===4,'blatt gruppen');
await m.evaluate(()=>document.querySelectorAll('.kk-inf .kk-vu')[0].click());await m.waitForTimeout(300);r=await m.evaluate(()=>[!!ui.akM.g,document.querySelectorAll('.kk-inf .kk-sd').length]);console.log('gr',r);ok(r[0]&&r[1]>=5,'blatt sdt');
await ck(m,'[data-kkz]');await m.evaluate(()=>document.querySelector('.kk-vb .kk-up').click());await m.waitForTimeout(200);await ck(m,'[data-kkz]');await m.evaluate(()=>document.querySelector('.kk-vb .kk-up').click());await m.waitForTimeout(200);await ck(m,'[data-kkn="1.3.3.2"]');
await ck(m,'.kk-bk');ok(await m.evaluate(()=>ui.kkSel==='1.3.3'),'zurück');
await ck(m,'[data-kksel]');ok(await m.evaluate(()=>!document.querySelector('.kk-inf')&&!ui.kkSel),'liste zu');
// Mitte: Verband wählen
await ck(m,'[data-kkz]');r=await m.evaluate(()=>[document.querySelectorAll('.kk-vb .kk-sg').length,!!document.querySelector('.kk-vb .kk-up')]);console.log('vb',r);ok(r[0]===4&&!r[1],'vb popup');
await m.evaluate(()=>document.querySelectorAll('.kk-vb .kk-sg')[1].click());await m.waitForTimeout(300);r=await m.evaluate(()=>[!!ui.akM.z,!document.querySelector('.kk-vb')]);ok(r[0]&&r[1],'vb gewählt');
await ck(m,'[data-kkz]');r=await m.evaluate(()=>!!document.querySelector('.kk-vb .kk-up'));ok(r,'vb hoch');await m.evaluate(()=>document.querySelector('.kk-vb .kk-up').click());await m.waitForTimeout(300);ok(await m.evaluate(()=>!ui.akM.z),'vb kp');
// Wochen zuteilen: Stift, Woche 2, Kachel und Kompetenz mit Teilkompetenzen
await ck(m,'[data-kked]');await ck(m,'[data-kkw="2"]');await ck(m,'[data-kkn="1.2.1"]');await ck(m,'[data-kkn="1.3.2"]');
r=await m.evaluate(()=>[kkWo('1.2.1'),kkLeaves('1.3.2').every(x=>kkWo(x)===2),document.querySelectorAll('.kk-t.w').length,document.querySelector('.kk-wb.on').textContent]);console.log('wochen',r);ok(r[0]===2&&r[1]&&r[2]>=7&&r[3]==='2','wochen');
await ck(m,'[data-kkn="1.2.1"]');ok(await m.evaluate(()=>kkWo('1.2.1')===0),'woche weg');await ck(m,'[data-kkn="1.2.1"]');
await ck(m,'[data-kkw="3"]');ok(await m.evaluate(()=>document.querySelectorAll('.kk-t.w').length===0&&document.querySelectorAll('.kk-t.wo').length>=7),'andere woche');await ck(m,'[data-kked]');
r=await m.evaluate(()=>[document.querySelectorAll('.kk-t.off').length,document.querySelectorAll('.kk-t:not(.off)').length,document.querySelectorAll('.kk-x:not(.off)').length]);console.log('nur woche',r);ok(r[0]===0,'leere woche zeigt alles');
await ck(m,'[data-kkw="2"]');r=await m.evaluate(()=>[document.querySelectorAll('.kk-t:not(.off)').length,[...document.querySelectorAll('.kk-t:not(.off)')].every(e=>e.matches('.w,.wp'))]);console.log('woche 2',r);ok(r[0]===9&&r[1],'nur woche 2');
await ck(m,'[data-kkw="2"]');ok(await m.evaluate(()=>!document.querySelector('.kk-t.off')),'alle');
await ck(m,'[data-kked]');ok(await m.evaluate(()=>ui.kkEd&&!ui.kkW),'bearbeiten');
// Pflicht je Funktion
await ck(m,'[data-kkn="1.5.1"]');r=await m.evaluate(()=>[kkFnOf('1.5.1.2').join(),document.querySelectorAll('.kk-fb.on').length]);ok(r[0]==='LMG'&&r[1]===1,'fn vorgabe '+r);
await ck(m,'[data-kkfn="RGW"]');ok(await m.evaluate(()=>kkFnOf('1.5.1.3').join()==='LMG,RGW'),'fn dazu');await ck(m,'[data-kkfn=""]');ok(await m.evaluate(()=>kkFnOf('1.5.1.3').length===0),'fn alle');
await ck(m,'[data-kkn="1.2.2"]');await ck(m,'[data-kkfn="DRO"]');ok(await m.evaluate(()=>kkFnOf('1.2.2').join()==='DRO'&&kkFnOf('1.2.3').length===0),'fn einzeln');
// Bezeichnung ändern und zurücksetzen
await ck(m,'[data-kksel]');await ck(m,'[data-kkn="1.4.4"]');await m.fill('[data-kktx]','Gefechtstechnik');await m.dispatchEvent('[data-kktx]','change');await m.waitForTimeout(300);
ok(await m.evaluate(()=>kkCat().N['1.4.4'].t==='Gefechtstechnik'&&[...document.querySelectorAll('.kk-x')].some(e=>e.textContent==='Gefechtstechnik')),'umbenennen');
await m.fill('[data-kktx]','');await m.dispatchEvent('[data-kktx]','change');await m.waitForTimeout(300);ok(await m.evaluate(()=>kkCat().N['1.4.4'].t==='Verfahren'&&!Object.keys(D.meta.kkTxt).length),'zurück');
// neue Kompetenz in Familie
await ck(m,'[data-kksel]');await ck(m,'[data-kkn="1.2"]');await m.fill('[data-kkni]','Orientieren bei Nacht');await m.press('[data-kkni]','Enter');await m.waitForTimeout(300);await m.evaluate(()=>{ui.kkZ=null;render()});await m.waitForTimeout(200);
r=await m.evaluate(()=>{const n=(D.meta.kkNeu||[])[0];return [n&&n.p,document.querySelectorAll('.kk-t').length,n&&!!document.querySelector(`[data-kkn="${n.id}"]`),!!document.querySelector('[data-kkdel]')]});console.log('neu',r);ok(r[0]==='1.2'&&r[1]===103&&r[2]&&r[3],'neu');
await ck(m,'[data-kkdel]');ok(await m.evaluate(()=>document.querySelectorAll('.kk-t').length===102&&!D.meta.kkNeu.length),'neu löschen');
await ck(m,'[data-kked]');
// Gruppe: Stand als Band
await ck(m,'[data-kkz]');await m.evaluate(n=>document.querySelectorAll('.kk-vb .kk-sg:not(.kk-up)')[n].click(),0);await m.waitForTimeout(300);await ck(m,'[data-kkz]');await m.evaluate(n=>document.querySelectorAll('.kk-vb .kk-sg:not(.kk-up)')[n].click(),0);await m.waitForTimeout(300);ok(await m.evaluate(()=>!!ui.akM.g&&!ui.akM.p),'gr');
await m.evaluate(()=>{const ps=D.personen.filter(p=>p.gruppeId===ui.akM.g&&!noAusb(p));ps.forEach(p=>kkSet(p.id,'1.2.1','ok'));kkSet(ps[0].id,'1.3.2','ok');touch();render()});await m.waitForTimeout(300);
r=await m.evaluate(()=>[document.querySelectorAll('.kk-bf').length,document.querySelectorAll('.kk-bf.lo').length]);console.log('band',r);ok(r[0]>=7&&r[1]>=5,'band');
await ck(m,'[data-kkn="1.3.2.1"]');r=await m.evaluate(()=>document.querySelectorAll('.kk-sd').length);ok(r>=2,'fehlende '+r);await ck(m,'.kk-sd');ok(await m.evaluate(n=>document.querySelectorAll('.kk-sd').length===n-1,r),'sdt ✓');await ck(m,'[data-kkall]');ok(await m.evaluate(()=>!document.querySelector('.kk-sd')),'alle ✓');
// Soldat: zweimal antippen, Regler
await ck(m,'[data-kkz]');await m.evaluate(n=>document.querySelectorAll('.kk-vb .kk-sg:not(.kk-up)')[n].click(),1);await m.waitForTimeout(300);ok(await m.evaluate(()=>!!ui.akM.p&&!!document.querySelector('[data-kkrng]')),'sdt');
await pd(m,'[data-kkn="1.1.2"]');await pd(m,'[data-kkn="1.1.2"]');await m.waitForTimeout(200);ok(await m.evaluate(()=>ausbGet(ui.akM.p,'k:1.1.2')==='ok'),'doppeltipp');
await m.evaluate(()=>{const e=document.querySelector('[data-kkrng]');e.value=1;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))});await m.waitForTimeout(300);
ok(await m.evaluate(()=>ausbGet(ui.akM.p,'k:1.2.1')===''&&document.querySelector('[data-kkrng]').value==='1'),'regler 1');
await m.evaluate(()=>{const e=document.querySelector('[data-kkrng]');e.value=2;e.dispatchEvent(new Event('change',{bubbles:true}))});await m.waitForTimeout(300);ok(await m.evaluate(()=>ausbGet(ui.akM.p,'k:1.3.2.4')==='ok'),'regler 2');
}
{const m=await (await b.newContext({viewport:{width:1400,height:850}})).newPage();m.on('pageerror',e=>errs.push(e.message));await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{D=demoData();setRole(D.zuege[1].id);touch();render()});await m.waitForTimeout(400);
await m.evaluate(()=>{currentTab='ausbildung';ui.akM={};render()});await m.waitForTimeout(300);await ck(m,'[data-kkn="1.2"]');
const r=await m.evaluate(()=>[document.querySelectorAll('.kk-t').length,!!document.querySelector('[data-kked]'),!!document.querySelector('[data-kkfn]'),!!document.querySelector('[data-kkni]')||!!document.querySelector('[data-kktx]'),!document.querySelector('[data-lwstart]')]);console.log('zfhr',r);ok(r[0]===102&&!r[1]&&!r[2]&&!r[3]&&r[4],'zfhr');}
console.log(errs);if(errs.length)process.exit(1);await b.close()})();
