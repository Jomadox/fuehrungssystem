// Gliederung: Funktion über Symbole wählen (LMG, RGW, TRP C, DRO, GRFHR, GEF O), Munition mit Patronensymbol
const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,t)=>{console.log((c?'ok ':'NOK ')+t);if(!c)bad++;};
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>{bad++;console.log('PERR',e.message)});
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(400);
await m.click('#fk-ftabs [data-ft="kraft"]');await m.waitForTimeout(500);
await m.evaluate(()=>{ui.zkOpen={};D.zuege.forEach(z=>ui.zkOpen[z.id]=true);ui.statZug=null;ui.stM={z:D.zuege[0].id,g:D.zuege[0].gruppen[0].id};render()});await m.waitForTimeout(300);
ok(await m.evaluate(()=>!document.querySelector('.gm-r input[data-key="funktion"]')&&document.querySelectorAll('.gm-r .fn-b').length>0),w+' Funktion als Symbolknopf');
ok(await m.evaluate(()=>{const b=document.querySelector('.pm-tog');return !!b&&!!b.querySelector('svg')&&!/·/.test(b.textContent)}),w+' Munition mit Symbol');
ok(await m.evaluate(()=>{const r=[...document.querySelectorAll('.gm-r')].find(x=>x.offsetParent&&x.querySelector('.danger[data-del]'));const x=r.querySelector('.danger[data-del]').getBoundingClientRect(),mu=r.querySelector('.pm-tog').getBoundingClientRect(),f=r.querySelector('.fn-b').getBoundingClientRect();return x.left>=mu.right-1&&x.left>=f.right&&x.right<=r.getBoundingClientRect().right+1}),w+' ✕ am Zeilenende hinter der Munition');
const fb=await m.$('.gm-r .fn-b:visible');await fb.click();await m.waitForTimeout(200);
ok(await m.evaluate(()=>{const P=document.getElementById('fn-pop');return !!P&&P.querySelectorAll('svg').length===8&&!P.querySelector('[title="INF"]')&&P.getBoundingClientRect().right<=innerWidth}),w+' Auswahl mit 8 Symbolen, ohne Inf');
const id=await m.evaluate(()=>document.getElementById('fn-pop').dataset.id);
await m.click('#fn-pop [title="DRO"]');await m.waitForTimeout(200);
ok(await m.evaluate(id=>D.personen.find(p=>p.id===id).funktion==='DRO'&&!document.getElementById('fn-pop')&&document.querySelector(`[data-fnpick="${id}"] svg`)&&document.querySelector(`[data-fnpick="${id}"]`).title==='DRO',id),w+' DRO gesetzt');
await m.click(`[data-fnpick="${id}"]`);await m.click('#fn-pop [title="FAHRER"]');await m.waitForTimeout(200);
ok(await m.evaluate(id=>{const s=document.querySelector(`[data-fnpick="${id}"] svg`);return D.personen.find(p=>p.id===id).funktion==='FAHRER'&&s.querySelectorAll('circle').length===4&&s.querySelector('path').getAttribute('d').startsWith('M6.4 6.4Q')},id),w+' Fahrer = geländetauglicher Lastwagen 52.003');
await m.click(`[data-fnpick="${id}"]`);await m.click('#fn-pop [title="LMG"]');await m.waitForTimeout(200);
ok(await m.evaluate(id=>{const p=D.personen.find(p=>p.id===id);return p.funktion==='LMG'&&hwOf(p)[0]==='lmg'},id),w+' LMG = Hauptmittel LMG');
ok(await m.evaluate(()=>{const g=D.zuege[0].gruppen[0];document.querySelector(`[data-addmember="${g.id}"]`).click();const p=D.personen.filter(x=>x.gruppeId===g.id).pop();return p.funktion===''&&fnOf('')===null&&fnOf('INF')===null&&!D.personen.some(x=>/^(inf|ada)/i.test(x.funktion||''))&&!FN_L.some(f=>f[0]==='INF')}),w+' ohne Funktion statt Inf');
await m.click(`[data-fnpick="${id}"]`);await m.click('#fn-pop [title="LMG"]');await m.waitForTimeout(200);
ok(await m.evaluate(id=>D.personen.find(p=>p.id===id).funktion==='',id),w+' aktive Funktion erneut = ohne Funktion');
ok(await m.evaluate(()=>{const x=JSON.parse(JSON.stringify(D));x.personen[0].funktion='INF';x.personen[1].funktion='AdA 3';x.personen[2].funktion='Breacher 1';x.meta.kkFn={'1.1':['INF'],'1.2':['INF','LMG']};const r=migrate(x)||x;return r.personen[0].funktion===''&&r.personen[1].funktion===''&&r.personen[2].funktion==='Breacher 1'&&!r.meta.kkFn['1.1']&&r.meta.kkFn['1.2'].join()==='LMG'}),w+' Altdaten: Inf wird ohne Funktion');
await m.click(`[data-fnpick="${id}"]`);await m.mouse.click(5,h-5);await m.waitForTimeout(100);ok(await m.evaluate(()=>!document.getElementById('fn-pop')),w+' schliesst bei Klick daneben');
await m.close();}
await b.close();if(bad){console.log('Error',bad);process.exit(1)}})();
