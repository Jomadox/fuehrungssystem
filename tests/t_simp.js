const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(w+e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();D.meta.betreuer=['A','B','C','D','E','F'];touch();render()});await m.waitForTimeout(500);
// 5 Betreuung
await m.evaluate(()=>{const t=NEW({id:"tz1",datum:D.meta.tag,von:"08:00",bis:"10:00",element:D.zuege[1].id,kategorie:"Einsatz",taetigkeit:"X",ort:"",abhaengig:""});D.termine.push(t);touch();__fkT.openTermin(null,t.id);});await m.waitForTimeout(400);
const btr=()=>m.evaluate(()=>[...document.querySelectorAll('#fk-tm .btb-b,#cal-panel .btb-b')].map(b=>b.textContent+(b.classList.contains('on')?'*':'')).join(' '));
await m.evaluate(()=>document.querySelector('[data-tmmore][title="Betreuung"]').click());await m.waitForTimeout(300);console.log(w,'btr0',await btr());await m.evaluate(()=>document.querySelector('[data-btbset$="|C"]').click());await m.waitForTimeout(300);console.log(w,'btrC',await btr());
// 8 Zug-Termin: Rolle Zfhr -> Aktionsplanung
console.log(w,'kp befrow',await m.evaluate(()=>[...document.querySelectorAll('.bef-row button')].map(b=>b.textContent.trim()).join('|')));
await m.evaluate(()=>{const z=D.zuege[1];setRole(z.id);render();__fkT.openTermin(null,'tz1')});await m.waitForTimeout(400);
console.log(w,'zfhr role',await m.evaluate(()=>ROLE+' el='+D.termine.find(t=>t.id==='tz1').element+' '+[...document.querySelectorAll('.bef-row button')].map(b=>b.textContent.trim()).join('|')));
await m.evaluate(()=>{setRole('bm');render()});
// 6 Selektion
await m.evaluate(()=>{const t=document.getElementById('fk-tm');if(t)t.hidden=true;document.querySelector('#fk-ftabs [data-ft="kraft"]')?.click()});await m.waitForTimeout(500);await m.evaluate(()=>document.querySelector('[data-kasel]').click());await m.waitForTimeout(500);
console.log(w,'sel',await m.evaluate(()=>[...document.querySelectorAll('.ka-top button')].map(b=>b.textContent+(b.classList.contains('on')?'*':'')).join(' ')));
await m.evaluate(()=>document.querySelector('.ka-steps [data-hkmode]').click());await m.waitForTimeout(300);await m.evaluate(()=>document.querySelector('[data-hkmode="rang"]').click());await m.waitForTimeout(300);
console.log(w,'hk',await m.evaluate(()=>ui.ka.bereich+' '+[...document.querySelectorAll('.ka-top button')].map(b=>b.textContent+(b.classList.contains('on')?'*':'')).join(' ')));
await m.screenshot({path:`sv/d_${w}_sel.png`});
await m.evaluate(()=>document.querySelector('.ka-steps [data-kamode]').click());await m.waitForTimeout(300);await m.evaluate(()=>document.querySelector('[data-kamode="g2"]').click());await m.waitForTimeout(300);
console.log(w,'uof',await m.evaluate(()=>ui.ka.bereich+' '+ui.ka.mode));
// 7 Settings
await m.evaluate(()=>document.querySelector('#fk-ftabs [data-ft="karte"]').click());await m.waitForTimeout(300);
await m.evaluate(()=>document.querySelector('#fk [data-set], #btn-set, .fk-gear, #fk-gear')&&0);
}console.log(errs);await b.close()})();
