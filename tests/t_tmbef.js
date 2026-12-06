const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(w+e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();const t=NEW({id:"tap1",datum:D.meta.tag,von:"08:00",bis:"14:00",element:"kp",kategorie:"Einsatz",taetigkeit:"Raum sichern",ort:"F7",abhaengig:""});D.termine.push(t);D.befehle=D.befehle||[];D.befehle.push(NEW({id:'bef|tap1',ap:{teil:[{id:'a',t:'x'}],a:{},vars:[{id:'v1',n:'Variante 1'}],p:{}}}));touch();render();__fkT.openTermin(null,'tap1')});await m.waitForTimeout(500);
const btn=()=>m.evaluate(()=>[...document.querySelectorAll('#fk-tm .bef-go')].map(b=>b.innerText.trim()+(b.dataset.ap5?'(5)':'')+' '+Math.round(b.getBoundingClientRect().width)).join(' | '));
console.log(w,'ohne fin',await btn());
await m.evaluate(()=>{document.querySelector('#fk-tm .sh-x, #fk-tm [data-tmclose]')&&0;D.befehle.find(r=>r.id==='bef|tap1').ap.fin=true;touch();});await m.keyboard.press('Escape');await m.waitForTimeout(300);await m.evaluate(()=>{render();__fkT.openTermin(null,'tap1')});await m.waitForTimeout(400);
console.log(w,'mit fin',await btn());await m.screenshot({path:'rev/tmbef_'+w+'.png'});
await m.click('#fk-tm [data-ap5]');await m.waitForTimeout(600);
console.log(w,'open',await m.evaluate(()=>currentTab+' S='+ui.apS+' slide='+(document.querySelector('.ap-ph b')||{}).textContent));
await m.evaluate(()=>document.querySelector('#fk-ftabs [data-ft="karte"]').click());await m.waitForTimeout(400);
await m.evaluate(()=>__fkT.openTermin(null,'tap1'));await m.waitForTimeout(400);await m.click('#fk-tm [data-apopen]:not([data-ap5])');await m.waitForTimeout(500);console.log(w,'ap',await m.evaluate(()=>currentTab+' S='+ui.apS));}
console.log(errs);await b.close()})();
