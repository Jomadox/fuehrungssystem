const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];const m=await (await b.newContext({viewport:{width:1400,height:850}})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{try{setRole('bm')}catch(e){};D=demoData();D.linien=[];touch();render()});await m.waitForTimeout(400);
const box=await m.locator('#fk #map').boundingBox();const X=x=>box.x+x,Y=y=>box.y+y;
const draw=async(typ,pts)=>{await m.click('#fk #add-d');await m.waitForTimeout(150);await m.click(`#fk [data-dpi="${typ}"]`);await m.click('#fk #dp-go');await m.waitForTimeout(100);
 for(const [x,y] of pts){await m.mouse.move(X(x),Y(y));await m.mouse.click(X(x),Y(y));await m.waitForTimeout(80);}
 await m.click('#mode-ok').catch(()=>{});await m.waitForTimeout(200);};
await draw('phase',[[500,500],[700,500]]);
await m.click('#fk #dr-x').catch(()=>{});
await draw('al',[[300,300],[505,507]]);
const r=await m.evaluate(()=>{const L=D.linien;const a=L[0].pts,b=L[1].pts;return [a,b].map(x=>JSON.stringify(x.map(p=>p.map(v=>+v.toFixed(4)))))});console.log(r);
console.log(errs);await b.close()})();
