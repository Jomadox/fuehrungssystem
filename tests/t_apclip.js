const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const m=await (await b.newContext({viewport:{width:1400,height:850}})).newPage();const errs=[];m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(500);
await m.evaluate(()=>{const t=NEW({id:"tap1",datum:D.meta.tag,von:"08:00",bis:"14:00",element:"kp",kategorie:"Einsatz",taetigkeit:"X",ort:"F7",abhaengig:""});D.termine.push(t);touch();__fkT.openTermin(null,t.id);});await m.waitForTimeout(400);
await m.click('#fk-tm [data-apopen]');await m.waitForTimeout(500);await m.click('[data-aps="2"]');await m.waitForTimeout(800);
// Gegner setzen
await m.click('#fk #add-r');await m.waitForTimeout(300);const mb=await (await m.$('#fk #map')).boundingBox();await m.mouse.dblclick(mb.x+mb.width*.15,mb.y+mb.height*.85);await m.waitForTimeout(500);
await m.keyboard.press('Escape');await m.evaluate(()=>{const x=document.querySelector('#fk #sheet .sh-x');x&&x.click()});await m.waitForTimeout(300);
const n0=await m.evaluate(()=>'ap='+D.aplage.length+' lage='+D.lage.length);
// Gegner anwählen: Marker anklicken
const red=await m.evaluate(()=>{const r=D.aplage.filter(x=>x.partei==='Rot'||x.side==='R').pop();return r&&r.id});
await m.mouse.click(mb.x+mb.width*.15,mb.y+mb.height*.85);await m.waitForTimeout(300);
await m.mouse.move(mb.x+mb.width*.4,mb.y+mb.height*.6);await m.keyboard.press('Control+c');await m.keyboard.press('Control+v');await m.waitForTimeout(500);
console.log('map',n0,'->',await m.evaluate(()=>'ap='+D.aplage.length+' lage='+D.lage.length));
await m.evaluate(()=>{const x=document.querySelector('#fk #sheet .sh-x');x&&x.click();document.activeElement&&document.activeElement.blur()});
// Zeitplan
const col=await m.$('.ap-cal .cal-col[data-lane]:not(.locked)');await col.scrollIntoViewIfNeeded();const cb=await col.boundingBox();await m.mouse.move(cb.x+cb.width*.2,cb.y+10);await m.mouse.down();await m.mouse.move(cb.x+cb.width*.35,cb.y+10,{steps:5});await m.mouse.up();await m.waitForTimeout(500);
await m.keyboard.press('Escape');await m.evaluate(()=>{const c=document.getElementById('cal-close');c&&c.click();document.activeElement&&document.activeElement.blur()});await m.waitForTimeout(300);
const ev=await m.$('.ap-cal .cal-ev');const eb=await ev.boundingBox();await m.mouse.click(eb.x+5,eb.y+5);await m.waitForTimeout(400);await m.evaluate(()=>document.activeElement&&document.activeElement.blur());
const t0=await m.evaluate(()=>D.apterm.length+' real='+D.termine.length+' et='+ui.editTermin+' inap='+D.apterm.some(x=>x.id===ui.editTermin)+' emb='+AP_EMB+' evs='+document.querySelectorAll('.ap-cal .cal-ev').length+' tab='+currentTab+' S='+ui.apS+' ap='+ui.ap+' fk='+!!document.querySelector('.ap-fk #fk'));
await m.mouse.move(cb.x+cb.width*.7,cb.y+10);await m.keyboard.press('Control+c');console.log('clip',await m.evaluate(()=>typeof calClip!=='undefined'&&calClip?calClip.element+' '+calClip.von:'none'),await m.evaluate(()=>document.activeElement.tagName));await m.keyboard.press('Control+v');await m.waitForTimeout(500);
console.log('cal',t0,'->',await m.evaluate(()=>D.apterm.length+' real='+D.termine.length+' '+D.apterm.map(x=>x.von).join()));
console.log(errs);await b.close()})();
