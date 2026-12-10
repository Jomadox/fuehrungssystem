// Eigenständiges Kompetenz-Werkzeug (kompetenzen/index.html): Katalog, Ziehen, Hinzufügen, Bearbeiten, Löschen mit Rückfrage, Rückgängig, Export/Import
const {chromium,devices}=require('./pw');const fs=require('fs'),path=require('path');(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,m)=>{if(!c){bad++;console.error('FEHLER',m);}};
const F='file://'+path.resolve(__dirname,'../kompetenzen/index.html');
for (const [n,o] of [['pc',{viewport:{width:1400,height:850},acceptDownloads:true}],['handy',{...devices['iPhone 13'],acceptDownloads:true}]]){const g=await (await b.newContext(o)).newPage();
const dlg=[];g.on('dialog',d=>{dlg.push(d.message());d.accept();});
await g.goto(F);await g.waitForSelector('.r');
ok(await g.locator('.r').count()===102,n+' 102 Kompetenzen');ok(await g.locator('section').count()===8,n+' 8 Stränge');
const ids=s=>g.$$eval(`section[data-s="${s}"] .r`,r=>r.map(x=>+x.dataset.nr));
const s0=await ids(0);
// Ziehen innerhalb Strang: erste Zeile hinter die dritte
const drag=async(from,to,after)=>{const h=await g.locator(`.r[data-nr="${from}"] .h`).boundingBox();const t=await g.locator(to).boundingBox();
 await g.mouse.move(h.x+h.width/2,h.y+h.height/2);await g.mouse.down();await g.mouse.move(h.x+h.width/2,h.y+20,{steps:3});
 await g.mouse.move(h.x+h.width/2,t.y+(after?t.height*0.8:t.height*0.2),{steps:8});await g.mouse.up();await g.waitForTimeout(100);};
if(n==='pc'){await drag(s0[0],`.r[data-nr="${s0[2]}"]`,true);const s1=await ids(0);ok(s1[2]===s0[0]&&s1[0]===s0[1],n+' Reihenfolge im Strang '+s1.slice(0,4));
 // in anderen Strang ziehen
 await g.click('[data-tg="0"]');const a0=await ids(1),b0=await ids(2);await drag(a0[0],`.r[data-nr="${b0[1]}"]`,false);const b1=await ids(2);ok(b1[1]===a0[0],n+' Strangwechsel '+b1.slice(0,3));ok(!(await ids(1)).includes(a0[0]),n+' aus altem Strang weg');
 await g.click('[data-tg="0"]');await g.click('#bU');await g.click('#bU');ok(JSON.stringify(await ids(0))===JSON.stringify(s0),n+' Rückgängig');}
else{ // Touch-Ziehen über Pointer-Ereignisse
 const h=await g.locator(`.r[data-nr="${s0[0]}"] .h`).boundingBox();const t=await g.locator(`.r[data-nr="${s0[2]}"]`).boundingBox();
 await g.evaluate(([x,y,y2])=>{const el=document.elementFromPoint(x,y);const P=(ty,yy,tg)=>(tg||document).dispatchEvent(new PointerEvent(ty,{bubbles:true,pointerId:7,pointerType:'touch',clientX:x,clientY:yy,isPrimary:true}));
  P('pointerdown',y,el);for(let i=1;i<=8;i++)P('pointermove',y+(y2-y)*i/8);P('pointerup',y2);},[h.x+h.width/2,h.y+h.height/2,t.y+t.height*0.8]);
 await g.waitForTimeout(100);const s1=await ids(0);ok(s1[2]===s0[0],n+' Touch-Ziehen '+s1.slice(0,4));await g.click('#bU');}
// Neue Kompetenz
await g.click('#add');await g.waitForSelector('#dK[open]');await g.fill('[data-k="kurz"]','Testkompetenz');await g.locator('[data-k="kurz"]').blur();
await g.click('[data-wk="1"]');await g.click('[data-art="verstehen"]');
await g.click('[data-pick]');await g.fill('#pq','Umgangs');await g.click('#pl button >> nth=0');
ok(await g.locator('#dK .chip:not(.pl)').count()>=1,n+' baut auf gesetzt');
await g.selectOption('[data-k="strang"]','7');await g.click('#dK [data-close]');
ok(await g.locator('.r').count()===103,n+' 103 nach Hinzufügen');const nr=await g.$eval('section[data-s="7"] .r:last-child',r=>+r.dataset.nr);ok(nr===113,n+' Nr 113');
ok((await g.textContent(`.r[data-nr="113"] .k`))==='Testkompetenz',n+' Name');
// Export
const [dl]=await Promise.all([g.waitForEvent('download'),g.click('#bE')]);const p=await dl.path();const J=JSON.parse(fs.readFileSync(p,'utf8'));
ok(J.format==='kompetenzkatalog'&&J.kompetenzen.length===103,n+' Export');const k=J.kompetenzen.find(x=>x.nr===113);ok(k&&k.art==='verstehen'&&k.baut.includes(1)&&k.strang==='Spezialisierung'&&k.neu,n+' Export Felder '+JSON.stringify(k));
// Löschen mit Rückfrage
await g.click('[data-edit="113"]');await g.click('[data-delk]');ok(dlg.some(m=>m.includes('löschen')),n+' Rückfrage');ok(await g.locator('.r').count()===102,n+' gelöscht');
// Neu laden: gespeichert
await g.reload();await g.waitForSelector('.r');ok(await g.locator('.r').count()===102,n+' gespeichert');
// Import
fs.writeFileSync(p,JSON.stringify(J));const [fc]=await Promise.all([g.waitForEvent('filechooser'),g.click('#bI')]);await fc.setFiles(p);await g.waitForTimeout(300);
ok(await g.locator('.r').count()===103,n+' Import');
// Suche
await g.click('#bQ');await g.fill('#q','Pist');console.log(n,'Suche',await g.locator('.r').count());ok(await g.locator('.r').count()>0&&await g.locator('.r').count()<20,n+' Suche');await g.click('#bQ');
// Strang: neu, umbenennen, nach Woche ordnen
await g.click('[data-addstr]');await g.fill('#sname','Teststrang');await g.click('#dS [data-close]');ok(await g.locator('section').count()===9&&(await g.textContent('section[data-s="8"] .sn'))==='Teststrang',n+' Strang neu');
await g.click('[data-sedit="0"]');await g.click('[data-sortw]');await g.click('#dS [data-close]');const wk=await g.$$eval('section[data-s="0"] .w',w=>w.map(x=>+x.textContent.slice(1)));ok(wk.every((v,i)=>!i||v>=wk[i-1]),n+' nach Woche');
// Hilfe
await g.click('#bH');ok(await g.isVisible('#help'),n+' Hilfe');await g.keyboard.press('Escape');
// Kein waagrechtes Überlaufen
ok(await g.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),n+' Breite');
}
console.log(bad?'FEHLER '+bad:'ok');process.exitCode=bad?1:process.exitCode;await b.close()})()
