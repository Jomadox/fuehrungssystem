const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(400);
const n=()=>m.evaluate(()=>JSON.stringify((D.linien||[]).map(l=>l.typ+':'+l.pts.length).slice(-2)));
const draw=async(dpi,pts)=>{await m.evaluate(()=>document.getElementById('add-d').click());await m.waitForTimeout(250);await m.evaluate(k=>document.querySelector('#sheet [data-dpi="'+k+'"]').click(),dpi);await m.waitForTimeout(150);await m.click('#dp-go');await m.waitForTimeout(250);
 for(let i=0;i<pts.length;i++){const [x,y]=pts[i];if(i===pts.length-1)await m.mouse.click(x,y,{button:'right'});else await m.mouse.click(x,y);await m.waitForTimeout(150);}await m.waitForTimeout(300);};
const cx=Math.round(w/2),cy=Math.round(h/2)-100;
await draw('phase',[[cx-120,cy],[cx,cy+40],[cx+100,cy-20]]);console.log(w,'linie',await n(),await m.evaluate(()=>!!document.querySelector('#hint .hint')));
await m.keyboard.press('Escape');await m.evaluate(()=>{const x=document.getElementById('dr-x');x&&x.click()});await m.waitForTimeout(200);
await draw('pfeil|haupt',[[cx+120,cy+200],[cx+60,cy+230],[cx+60,cy+180],[cx-20,cy+240],[cx-120,cy+200]]);console.log(w,'pfeil',await n(),await m.evaluate(()=>!!document.querySelector('#hint .hint')));
await m.screenshot({path:'rclick_'+w+'.png'});}
console.log(errs);await b.close()})();
