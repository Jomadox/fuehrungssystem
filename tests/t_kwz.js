// Eigenständiges Kompetenz-Werkzeug (kompetenzen/index.html): Tafel auf einem Bildschirm, Ziehen, Lernpfad verbinden, Hinzufügen, Strang, Löschen mit Rückfrage, Rückgängig, Export/Import
const {chromium,devices}=require('./pw');const fs=require('fs'),path=require('path');(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,m)=>{if(!c){bad++;console.error('FEHLER',m);}};
const F='file://'+path.resolve(__dirname,'../kompetenzen/index.html');
for (const [n,o] of [['pc',{viewport:{width:1400,height:850},acceptDownloads:true}],['handy',{...devices['iPhone 13'],acceptDownloads:true}],['quer',{...devices['iPhone 13 landscape'],acceptDownloads:true}]]){const g=await (await b.newContext(o)).newPage();
const dlg=[];g.on('dialog',d=>{dlg.push(d.message());d.accept();});
await g.goto(F);await g.waitForSelector('.t');
ok(await g.locator('.t').count()===102,n+' 102 Kompetenzen');ok(await g.locator('.col').count()===8,n+' 8 Stränge');
// ein Bildschirm: kein Scrollen, alle Kacheln sichtbar
ok(await g.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&document.documentElement.scrollHeight<=innerHeight+1&&[...document.querySelectorAll('.t')].every(t=>{const r=t.getBoundingClientRect();return r.bottom<=innerHeight+1&&r.right<=innerWidth+1&&r.height>=10;})),n+' alles auf einem Bildschirm');
const ids=s=>g.$$eval(`.lst[data-s="${s}"] .t`,r=>r.map(x=>+x.dataset.nr));
const box=s=>g.locator(s).boundingBox();
// Ziehen (Maus bzw. Finger über Pointer-Ereignisse)
const drag=async(from,toSel,after)=>{const h=await box(`.t[data-nr="${from}"]`),t=await box(toSel),x0=h.x+h.width/2,y0=h.y+h.height/2,x1=t.x+t.width/2,y1=t.y+(after?t.height*.8:t.height*.2);
 if(n==='pc'){await g.mouse.move(x0,y0);await g.mouse.down();await g.mouse.move(x0+10,y0+10,{steps:3});await g.mouse.move(x1,y1,{steps:10});await g.mouse.up();}
 else await g.evaluate(([x0,y0,x1,y1])=>{const el=document.elementFromPoint(x0,y0);const P=(ty,x,y,tg)=>(tg||window).dispatchEvent(new PointerEvent(ty,{bubbles:true,pointerId:7,pointerType:'touch',clientX:x,clientY:y,isPrimary:true}));
  P('pointerdown',x0,y0,el);for(let i=1;i<=10;i++)P('pointermove',x0+(x1-x0)*i/10,y0+(y1-y0)*i/10);P('pointerup',x1,y1);},[x0,y0,x1,y1]);
 await g.waitForTimeout(80);};
const s0=await ids(0),a1=await ids(1);
await drag(s0[0],`.t[data-nr="${s0[2]}"]`,true);let s1=await ids(0);ok(s1[2]===s0[0]&&s1[0]===s0[1],n+' Reihenfolge '+s1.slice(0,4));
await drag(s0[1],`.t[data-nr="${a1[1]}"]`,false);const b1=await ids(1);ok(b1[1]===s0[1]&&!(await ids(0)).includes(s0[1]),n+' Strangwechsel '+b1.slice(0,3));
await g.click('#bU');await g.click('#bU');ok(JSON.stringify(await ids(0))===JSON.stringify(s0),n+' Rückgängig');
// Antippen: Lernpfad
const tapT=async nr=>{const h=await box(`.t[data-nr="${nr}"]`);if(n==='pc')await g.mouse.click(h.x+h.width/2,h.y+h.height/2);else await g.evaluate(([x,y])=>{const el=document.elementFromPoint(x,y);for(const ty of ['pointerdown','pointerup'])(ty==='pointerdown'?el:window).dispatchEvent(new PointerEvent(ty,{bubbles:true,pointerId:3,pointerType:'touch',clientX:x,clientY:y,isPrimary:true}));},[h.x+h.width/2,h.y+h.height/2]);await g.waitForTimeout(60);};
await tapT(14);ok(await g.locator('.t.sel').count()===1&&await g.locator('#bL,#ln,.t.anc').count()===0,n+' Auswahl ohne Verbindungen');
await g.waitForTimeout(450);await tapT(14);ok(await g.locator('.t.sel').count()===0,n+' abgewählt');
await g.waitForTimeout(450);await tapT(14);await tapT(14);ok(await g.isVisible('#dK[open]')&&(await g.textContent('#dK .dh b'))==='14',n+' Doppelklick bearbeitet');ok(await g.locator('#dK .chip').count()===0,n+' keine Baut-auf-Liste');await g.click('#dK [data-close]');
await g.keyboard.press('Delete');ok(await g.locator('.t').count()===101&&!(await g.evaluate(()=>!!S.k[14])),n+' Entf löscht');await g.click('#bU');
await g.waitForTimeout(450);await tapT(14);await g.keyboard.press('Backspace');ok(await g.locator('.t').count()===101,n+' Backspace löscht');await g.click('#bU');ok(await g.locator('.t').count()===102,n+' zurück');
await g.waitForTimeout(450);await tapT(14);await g.click('#bDel');ok(await g.locator('.t').count()===101,n+' Papierkorb');await g.click('#bU');
// Neue Kompetenz in Strang 7
await g.click('[data-addin="7"]');await g.waitForSelector('#dK[open]');await g.fill('[data-k="kurz"]','Testkompetenz');await g.locator('[data-k="kurz"]').blur();
await g.click('[data-wk="1"]');await g.click('[data-art="verstehen"]');await g.click('#dK [data-close]');
ok(await g.locator('.t').count()===103,n+' 103');const nr=(await ids(7)).pop();ok(nr===113,n+' Nr 113');ok((await g.textContent('.t[data-nr="113"] .k'))==='Testkompetenz',n+' Name');
await g.click('#bX');
// Export
const [dl]=await Promise.all([g.waitForEvent('download'),g.click('#bE')]);const p=await dl.path();const J=JSON.parse(fs.readFileSync(p,'utf8'));
const k=J.kompetenzen.find(x=>x.nr===113);ok(J.format==='kompetenzkatalog'&&J.kompetenzen.length===103&&k&&k.art==='verstehen'&&k.strang==='Spezialisierung',n+' Export '+JSON.stringify(k));
// Löschen mit Rückfrage
await g.waitForTimeout(450);await tapT(113);await tapT(113);await g.click('[data-delk]');ok(dlg.some(m=>m.includes('löschen')),n+' Rückfrage');ok(await g.locator('.t').count()===102,n+' gelöscht');
await g.reload();await g.waitForSelector('.t');ok(await g.locator('.t').count()===102,n+' gespeichert');
// Import
fs.writeFileSync(p,JSON.stringify(J));const [fc]=await Promise.all([g.waitForEvent('filechooser'),g.click('#bI')]);await fc.setFiles(p);await g.waitForTimeout(300);ok(await g.locator('.t').count()===103,n+' Import');
// Neuer Strang = neue Spalte, alles weiter auf einem Bildschirm
await g.click('[data-addstr]');await g.fill('#sname','Teststrang');await g.click('#dS [data-close]');ok(await g.locator('.col').count()===9&&(await g.textContent('.col[data-s="8"] .sn'))==='Teststrang',n+' Strang neu');
await drag(113,'.col[data-s="8"] .ad',false);ok((await ids(8))[0]===113,n+' in neuen Strang gezogen');
ok(await g.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),n+' 9 Spalten passen');
await g.click('[data-sedit="0"]');await g.click('[data-sortw]');await g.click('#dS [data-close]');const wk=await g.$$eval('.lst[data-s="0"] .w',w=>w.map(x=>+x.textContent));ok(wk.every((v,i)=>!i||v>=wk[i-1]),n+' nach Woche');
// Suche, Hilfe
await g.click('#bQ');await g.fill('#q','Pist');ok(await g.locator('.t.hit').count()>0,n+' Suche');await g.click('#bQ');
await g.click('#bH');ok(await g.isVisible('#help'),n+' Hilfe');await g.keyboard.press('Escape');
}
console.log(bad?'FEHLER '+bad:'ok');process.exitCode=bad?1:process.exitCode;await b.close()})()
