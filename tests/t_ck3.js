const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{try{setRole('bm')}catch(e){};D=demoData();touch();render()});await m.waitForTimeout(400);
const st=()=>m.evaluate(()=>{const d=document.querySelector('#fk #d-pick'),r=document.querySelector('#fk .ckpop input[type=range]'),p=document.querySelector('#fk .ckpop').getBoundingClientRect(),hd=document.querySelector('#fk header').getBoundingClientRect();return {d:!!(d&&d.offsetParent),r:!!(r&&r.offsetParent),pw:p.width|0,hw:hd.width|0,pl:p.left|0,hl:hd.left|0}});
await m.click('#fk #clock .ck-t');await m.waitForTimeout(200);console.log(w,'zeit',JSON.stringify(await st()));
await m.screenshot({path:`ck${w}.png`,clip:{x:Math.max(0,w-760),y:0,width:Math.min(w,760),height:130}});
await m.click('#fk #clock .ck-d');await m.waitForTimeout(200);console.log(' datum',JSON.stringify(await st()));
await m.click('#fk #clock .ck-d');await m.waitForTimeout(200);console.log(' zu',JSON.stringify(await st()));}
console.log(errs);await b.close()})();
