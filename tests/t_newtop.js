const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(e.message));m.on('dialog',d=>{console.log(w,'dialog',d.message().slice(0,50));d.dismiss()});
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(400);
await m.click('#fk-set');await m.waitForTimeout(300);
console.log(w,await m.evaluate(()=>[...document.querySelectorAll('#sheet .sh-h button')].map(e=>{const r=e.getBoundingClientRect();return (e.id||e.className)+' '+Math.round(r.x)+','+Math.round(r.y)+' '+Math.round(r.width)+'x'+Math.round(r.height)})));
const ab=await m.evaluate(()=>{const e=document.querySelector('#sheet [data-badd]');e.scrollIntoView();const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]});
await m.screenshot({path:'nt_'+w+'.png',clip:{x:Math.max(0,ab[0]-10),y:ab[1]-10,width:60,height:60}});await m.screenshot({path:'nth_'+w+'.png'});
await m.click('#sheet [data-newall]');await m.waitForTimeout(400);}
console.log(errs);await b.close()})();
