const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>{errs.push(w+' '+e.message);console.log('PERR',e.stack.slice(0,400))});
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(500);
console.log(w,'tabs',await m.evaluate(()=>[...document.querySelectorAll('#fk-ftabs button')].map(b=>b.dataset.ft).join(',')));
const tid=await m.evaluate(()=>{const t=NEW({id:"tap1",datum:D.meta.tag,von:"08:00",bis:"14:00",element:"kp",kategorie:"Einsatz",taetigkeit:"Raum Reppischtal sichern",ort:"F7",abhaengig:""});D.termine.push(t);touch();D.meta.tag=t.datum;__fkT.openTermin(null,t.id);return t.id;});await m.waitForTimeout(400);
console.log(w,'btn',await m.evaluate(()=>!!document.querySelector('#fk-tm [data-apopen]')));
await m.click('#fk-tm [data-apopen]');await m.waitForTimeout(500);
console.log(w,await m.evaluate(()=>currentTab+' '+ui.apS+' steps='+document.querySelectorAll('.ap-steps button').length+' tab='+(document.querySelector('#fk-ftabs .on')||{}).dataset?.ft));
// Schritt 1
await m.fill('[data-apf$=".t"]','Sicherung Raum');await m.click('[data-apdel]:nth-child(2)');
await m.click('[data-aptm2]');await m.waitForTimeout(300);await m.click('[data-aptmadd]');await m.waitForTimeout(300);

console.log(w,'s1',await m.evaluate(id=>{const r=D.befehle.find(x=>x.id==='bef|'+id);return JSON.stringify(r.ap.teil)+' its='+D.termine.filter(x=>x.ap===id).map(x=>x.element+':'+x.taetigkeit).join(',')+' iz='+document.querySelectorAll('.ap-iz').length},tid));
await m.screenshot({path:'rev/ap1_'+w+'.png',fullPage:true});
// Schritt 2
await m.click('[data-aps="2"]');await m.waitForTimeout(800);
console.log(w,'s2 emb',await m.evaluate(()=>{const f=document.getElementById('fk');return 'inbox='+!!f.closest('.ap-fk')+' hidden='+f.hidden+' units='+document.querySelectorAll('#fk .leaflet-marker-icon').length+' lage='+D.lage.length+' aplage='+(D.aplage||[]).length}));
await m.click('#fk #add-r');await m.waitForTimeout(400);const mb=await (await m.$('#fk #map')).boundingBox();
if(w>900){await m.mouse.dblclick(mb.x+mb.width*.1,mb.y+mb.height*.9);}else{await m.mouse.click(mb.x+mb.width*.1,mb.y+mb.height*.9,{button:'right'});}await m.waitForTimeout(600);
console.log(w,'placed',await m.evaluate(()=>'lage='+D.lage.length+' aplage='+(D.aplage||[]).length+' sheet='+!document.querySelector('#fk #sheet').hidden));
await m.keyboard.press('Escape');await m.evaluate(()=>{const x=document.querySelector('#fk #sheet .sh-x');x&&x.click()});await m.waitForTimeout(300);
await m.screenshot({path:'rev/ap2e_'+w+'.png'});
if(w>900){const col=await m.$('.ap-cal .cal-col[data-lane]:not(.locked)');await col.scrollIntoViewIfNeeded();const cb=await col.boundingBox();await m.mouse.move(cb.x+cb.width*.2,cb.y+10);await m.mouse.down();await m.mouse.move(cb.x+cb.width*.45,cb.y+10,{steps:5});await m.mouse.up();await m.waitForTimeout(500);
console.log(w,'cal',await m.evaluate(()=>currentTab+' S'+ui.apS+' et='+ui.editTermin+' h='+document.querySelector('#view').innerHTML.length+' cal='+!!document.querySelector('.ap-cal')+' apterm='+(D.apterm||[]).map(x=>x.element+' '+x.von+'-'+x.bis).join()+' real='+D.termine.length+' panel='+!!document.querySelector('.ap-cal #cal-panel')+' tag='+D.meta.tag));
const ti=await m.$('.ap-cal #cal-panel [data-key="taetigkeit"]');if(ti){await ti.fill('Angriff');await m.keyboard.press('Tab');}await m.waitForTimeout(300);}
else{await m.evaluate(()=>{});}
await m.fill('[data-apf="a.leist"]','Halten');
console.log(w,'s2',await m.evaluate(id=>{const a=D.befehle.find(x=>x.id==='bef|'+id).ap;return 'apt='+(D.apterm||[]).map(x=>x.taetigkeit).join()+' a='+a.a.leist},tid));
await m.click('[data-apvadd]');await m.waitForTimeout(600);
console.log(w,'vars',await m.evaluate(id=>D.befehle.find(x=>x.id==='bef|'+id).ap.vars.map(v=>v.n+':'+(D.apterm||[]).filter(x=>x.apv===v.id).length).join(),tid));
await m.screenshot({path:'rev/ap2_'+w+'.png'});
// Schritt 3
await m.click('[data-aps="3"]');await m.waitForTimeout(800);await m.fill('[data-apf="var.1.st"]','schnell');await m.$eval('[data-apsel="1"]',e=>e.click());await m.waitForTimeout(500);
console.log(w,'sync',await m.evaluate(()=>D.termine.filter(x=>x.apsrc).map(x=>x.id.slice(0,3)+' '+x.taetigkeit+' '+x.von).join()));await m.$eval('[data-apsel="0"]',e=>e.click());await m.waitForTimeout(400);console.log(w,'lagesync',await m.evaluate(()=>D.lage.filter(x=>x.apsrc).map(x=>x.id.slice(0,3)+' ab='+x.apab).join()));console.log(w,'s3',await m.evaluate(()=>document.querySelectorAll('.ap-vk').length+' maps='+document.querySelectorAll('.ap-map .leaflet-tile-container').length+' sel='+document.querySelectorAll('.ap-vk.sel').length));
await m.screenshot({path:'rev/ap3_'+w+'.png',fullPage:true});
// Schritt 4
await m.click('[data-aps="4"]');await m.waitForTimeout(800);await m.fill('[data-apf="p.blem"]','Gegner greift von Norden an');await m.click('[data-apo="2"]');await m.waitForTimeout(300);await m.fill('[data-apf="r.absicht"]','Ich will den Raum halten');
await m.click('[data-apo="3"]');await m.waitForTimeout(300);console.log(w,'s4',await m.evaluate(()=>document.querySelector('.ap-vn').textContent+' auf='+document.querySelectorAll('[data-apf^="r.auf."]').length+' ftop='+document.body.classList.contains('fk-aptop')+' '+document.getElementById('fk-ftabs').getBoundingClientRect().top));
await m.screenshot({path:'rev/ap4_'+w+'.png'});
// Schritt 5
await m.click('[data-aps="5"]');await m.waitForTimeout(500);console.log(w,'fin',await m.evaluate(()=>D.termine.filter(x=>x.apsrc).length+' lage='+D.lage.filter(x=>x.apsrc).length));
for(let i=0;i<5;i++){console.log(w,'s5',await m.evaluate(()=>document.querySelector('.ap-ph b').textContent+': '+document.querySelector('.ap-pc').innerText.slice(0,80).replace(/\n/g,' / ')));if(i==2)await m.screenshot({path:'rev/ap5_'+w+'.png'});await m.keyboard.press('ArrowRight');await m.waitForTimeout(300);}
console.log(w,'ft',await m.evaluate(()=>{const F=document.getElementById('fk-ftabs'),r=F.getBoundingClientRect(),g=document.getElementById('fk-gear');return JSON.stringify([r.x,r.y,r.width,F.style.cssText,g&&JSON.stringify(g.getBoundingClientRect())])}));await m.click('#fk-ftabs [data-ft="karte"]');await m.waitForTimeout(400);console.log(w,'zurück',await m.evaluate(()=>'role='+!!document.querySelector('#fk-role').offsetParent+' '+currentTab+' akt-tab='+!!document.querySelector('#fk-ftabs [data-ft="akt"]')));}
console.log(errs);await b.close()})();
