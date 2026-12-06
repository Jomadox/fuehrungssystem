const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(400);
await m.evaluate(()=>document.getElementById('add-d').click());await m.waitForTimeout(300);
await m.evaluate(()=>document.querySelector('#sheet .dp-pa [data-ptpa=Rot]').scrollIntoView());await m.click('#sheet .dp-pa [data-ptpa=Rot]');await m.waitForTimeout(300);
console.log(w,await m.evaluate(()=>{const on=document.querySelector('#sheet .dp-b.on span');const st=[...document.querySelectorAll('#sheet [data-dpi^="pfeil"] svg [stroke]')].slice(0,2).map(e=>e.getAttribute('stroke')+'/'+e.getAttribute('fill'));return (on&&on.textContent)+' '+document.querySelector('#sheet .dp-pa .on').textContent+' '+st.join(',')}));
await m.evaluate(()=>document.querySelector('#sheet .dp-kh').scrollIntoView());await m.waitForTimeout(200);await m.screenshot({path:'pfpa_'+w+'.png'});
// Pfeil zeichnen
await m.click('#dp-go');await m.waitForTimeout(300);const cx=w/2,cy=h/2;for(const [x,y] of [[cx+120,cy],[cx+60,cy],[cx+60,cy-30],[cx-100,cy]])await m.mouse.click(x,y),await m.waitForTimeout(120);await m.mouse.dblclick(cx-100,cy);await m.waitForTimeout(400);
console.log(w,'drawn',await m.evaluate(()=>JSON.stringify((D.linien||[]).filter(l=>l.typ==='pfeil').map(l=>l.partei))));}
console.log(errs);await b.close()})();
