const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(w+e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(600);
await m.evaluate(()=>{const x=document.querySelector('#fk #sheet .sh-x');x&&x.click()});await m.click('#fk #add-d');await m.waitForTimeout(300);
console.log(w,'pal',await m.evaluate(()=>[...document.querySelectorAll('#fk [data-dpi]')].slice(0,5).map(b=>b.dataset.dpi).join(',')));
await m.click('#fk [data-dpi="fpoly"]');await m.waitForTimeout(200);await m.click('#fk [data-dcol="#c62828"]');await m.waitForTimeout(200);await m.screenshot({path:'rev/free_pal_'+w+'.png'});await m.click('#fk #dp-go');await m.waitForTimeout(300);
const mb=await (await m.$('#fk #map')).boundingBox();const P=[[.3,.3],[.6,.28],[.65,.55],[.35,.6]];
for(const [x,y] of P){await m.mouse.click(mb.x+mb.width*x,mb.y+mb.height*y);await m.waitForTimeout(150);}
await m.mouse.click(mb.x+mb.width*.3,mb.y+mb.height*.3);await m.waitForTimeout(400);
const n=await m.$('#fk #sheet [data-d="name"]');if(n){await n.fill('Raum West');await m.keyboard.press('Tab');}await m.waitForTimeout(300);
console.log(w,'poly',await m.evaluate(()=>{const l=D.linien.filter(x=>x.typ==='fpoly').pop();return l?l.col+' '+l.name+' pts='+l.pts.length+' svgtext='+[...document.querySelectorAll('#drw text')].map(t=>t.textContent).join('/'):'none'}));
// Pfeil
await m.evaluate(()=>{const x=document.querySelector('#fk #dr-x');x&&x.click()});await m.click('#fk #add-d');await m.waitForTimeout(300);await m.click('#fk [data-dpi="fpf"]');await m.click('#fk #dp-go');await m.waitForTimeout(200);
await m.mouse.click(mb.x+mb.width*.2,mb.y+mb.height*.8);await m.waitForTimeout(150);await m.mouse.click(mb.x+mb.width*.5,mb.y+mb.height*.7,{button:'right'});await m.waitForTimeout(400);
console.log(w,'pfeil',await m.evaluate(()=>{const l=D.linien.filter(x=>x.typ==='fpf').pop();return l?l.col+' pts='+l.pts.length:'none'}));
await m.evaluate(()=>{const x=document.querySelector('#fk #dr-x');x&&x.click()});await m.waitForTimeout(300);await m.screenshot({path:'rev/free_'+w+'.png'});}
console.log(errs);await b.close()})();
