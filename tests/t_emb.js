const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const m=await (await b.newContext({viewport:{width:1400,height:850}})).newPage();
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(500);
await m.evaluate(()=>{const t=NEW({id:"tap1",datum:D.meta.tag,von:"08:00",bis:"14:00",element:"kp",kategorie:"Einsatz",taetigkeit:"X",ort:"F7",abhaengig:""});D.termine.push(t);touch();__fkT.openTermin(null,t.id);});await m.waitForTimeout(400);
await m.click('#fk-tm [data-apopen]');await m.waitForTimeout(500);await m.click('[data-aps="2"]');await m.waitForTimeout(800);
console.log(await m.evaluate(()=>[...document.querySelectorAll('#fk button,#fk input,#fk .clk,#fk [id]')].filter(e=>e.offsetParent&&e.getBoundingClientRect().top<document.querySelector('#fk').getBoundingClientRect().top+60).map(e=>e.tagName+'#'+e.id+'.'+e.className+' '+(e.title||'')).join('\n')));
await m.screenshot({path:'rev/emb.png'});await b.close()})();
