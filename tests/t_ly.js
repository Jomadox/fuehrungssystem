const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>{errs.push(w+' '+e.message);console.log('PERR',e.stack.slice(0,400))});
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(500);
const tid=await m.evaluate(()=>{const t=NEW({id:"tly",datum:D.meta.tag,von:"08:00",bis:"14:00",element:"kp",kategorie:"Einsatz",taetigkeit:"Raum sichern",ort:"F7",abhaengig:""});D.termine.push(t);touch();__fkT.openTermin(null,t.id);return t.id;});await m.waitForTimeout(400);
await m.click('#fk-tm [data-apopen]');await m.waitForTimeout(500);
await m.click('[data-aps="2"]');await m.waitForTimeout(800);
console.log(w,'s2 ly hidden (1 Var)',await m.evaluate(()=>document.getElementById('fk-ly').hidden));
await m.click('#fk #add-r');await m.waitForTimeout(400);const mb=await (await m.$('#fk #map')).boundingBox();
if(w>900)await m.mouse.dblclick(mb.x+mb.width*.3,mb.y+mb.height*.6);else await m.mouse.click(mb.x+mb.width*.3,mb.y+mb.height*.6,{button:'right'});await m.waitForTimeout(500);
await m.keyboard.press('Escape');await m.evaluate(()=>{const x=document.querySelector('#fk #sheet .sh-x');x&&x.click()});await m.waitForTimeout(300);
await m.click('[data-apvadd]');await m.waitForTimeout(700);
console.log(w,'s2 ly btn',await m.evaluate(()=>!document.getElementById('fk-ly').hidden&&getComputedStyle(document.getElementById('fk-ly')).display));
await m.click('#fk-ly');await m.waitForTimeout(300);
console.log(w,'pop rows',await m.evaluate(()=>document.querySelectorAll('#ly-pop .ly-r').length+' '+document.querySelector('#ly-pop .ly-n').textContent));
await m.click('#ly-pop [data-lye]');await m.waitForTimeout(400);
console.log(w,'overlay',await m.evaluate(()=>{const P=document.querySelector('#fk .leaflet-ly0-pane');return P.style.display+'|'+P.style.opacity+'|n='+P.querySelectorAll('.ap-di').length}));
await m.$eval('#ly-pop [data-lyo]',e=>{e.value=30;e.dispatchEvent(new Event('input',{bubbles:true}))});
console.log(w,'op',await m.evaluate(()=>document.querySelector('#fk .leaflet-ly0-pane').style.opacity));
// Schritt 3: eine Karte, Ebenen je Variante
await m.click('[data-aps="3"]');await m.waitForTimeout(900);
console.log(w,'s3',await m.evaluate(()=>'maps='+document.querySelectorAll('#view .ap-map').length+' rows='+document.querySelectorAll('#view .ap-vk .ly-r').length+' panes='+document.querySelectorAll('#view .leaflet-v0-pane,#view .leaflet-v1-pane').length+' sig0='+document.querySelectorAll('#view .leaflet-v0-pane .ap-di').length+' sig1='+document.querySelectorAll('#view .leaflet-v1-pane .ap-di').length));
await m.click('#view .ap-vk:nth-child(2) [data-lye]');await m.$eval('#view .ap-vk:nth-child(1) [data-lyo]',e=>{e.value=40;e.dispatchEvent(new Event('input',{bubbles:true}))});
console.log(w,'s3 toggle',await m.evaluate(()=>document.querySelector('#view .leaflet-v1-pane').style.display+'|'+document.querySelector('#view .leaflet-v0-pane').style.opacity+'|'+document.querySelector('#view .ap-vk:nth-child(2) .ly-r').className));
await m.fill('[data-apf="var.1.st"]','schnell');await m.$eval('[data-apsel="1"]',e=>e.click());await m.waitForTimeout(500);
console.log(w,'sel',await m.evaluate(()=>document.querySelectorAll('.ap-vk.sel').length+' '+document.querySelector('#view .ap-map.ly').getBoundingClientRect().height));
// Lage-Karte: Varianten des Tages
await m.click('#fk-ftabs [data-ft="karte"]');await m.waitForTimeout(600);
console.log(w,'lage ly',await m.evaluate(()=>currentTab+' btn='+!document.getElementById('fk-ly').hidden+' list='+lyList().map(l=>l.n).join(';')));
await m.click('#fk-ly');await m.waitForTimeout(300);await m.click('#ly-pop .ly-r:nth-child(2) [data-lye]');await m.waitForTimeout(400);
console.log(w,'lage overlay',await m.evaluate(()=>{const P=document.querySelector('#fk .leaflet-ly1-pane');return P.style.display+'|n='+P.querySelectorAll('.ap-di').length+' lage='+D.lage.length}));
}
console.log('errs',errs);await b.close()})();
