const {chromium,devices}=require('./pw');
(async()=>{const b=await chromium.launch();const errs=[];
for (const [n,o] of [['pc',{viewport:{width:1400,height:850}}],['m',devices['iPhone 13']]]){
const ctx=await b.newContext(o);const m=await ctx.newPage();m.on('pageerror',e=>errs.push(n+': '+e.message));m.on('dialog',d=>d.accept());
await m.clock.install({time:new Date('2026-10-19T10:00:00')});
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));
await m.evaluate(()=>{try{setRole('bm')}catch(e){};D=demoData();touch();currentTab='pend';ui.fuPend=false;render()});await m.waitForTimeout(400);
const W=o.viewport?o.viewport.width:390;
// Raum zeichnen
await m.click('#fk #add-d');await m.click('#fk [data-dpi="sichern"]');await m.click('#fk #dp-go');
const pts=[[W*0.3,300],[W*0.6,310],[W*0.5,420]];for(const [x,y] of pts){await (o.viewport?m.mouse.click(x,y):m.touchscreen.tap(x,y));await m.waitForTimeout(80);}await m.click('#fk #mode-ok');await m.waitForTimeout(200);
if(!o.viewport){ if(await m.$('#fk #dr-x')) await m.click('#fk #dr-x'); await m.waitForTimeout(150);
  // re-select by clicking line
  await m.evaluate(()=>{const g=[...document.querySelectorAll('#fk [data-dr]')].pop();g.querySelector('path,polyline,polygon').dispatchEvent(new MouseEvent('click',{bubbles:true}))});await m.waitForTimeout(200);}
const info=()=>m.evaluate(()=>{const l=D.linien[D.linien.length-1];return {n:l.pts.length,p0:l.pts[0].map(v=>+v.toFixed(4)).join(','),nodes:document.querySelectorAll('#fk .d-ed.node').length,mid:document.querySelectorAll('#fk .d-ed.mid').length,mv:document.querySelectorAll('#fk .d-ed.mv').length}});
console.log(n,'sel',JSON.stringify(await info()));await m.screenshot({path:'fk/edit_'+n+'_0.png'});
const box=async s=>m.evaluate(s=>{const e=document.querySelector(s).getBoundingClientRect();return [e.x+e.width/2,e.y+e.height/2]},s);
const drag=async(s,dx,dy)=>{const [x,y]=await box(s);await m.mouse.move(x,y);await m.mouse.down();for(let i=1;i<=5;i++){await m.mouse.move(x+dx*i/5,y+dy*i/5);await m.waitForTimeout(20);}await m.mouse.up();await m.waitForTimeout(250);};
await drag('#fk .d-ed.node',-40,-30);console.log(n,'node',JSON.stringify(await info()));
await drag('#fk .d-ed.mid',0,-50);console.log(n,'mid',JSON.stringify(await info()));
await drag('#fk .d-ed.mv',30,40);console.log(n,'move',JSON.stringify(await info()));
await m.screenshot({path:'fk/edit_'+n+'_1.png'});
const [x,y]=await box('#fk .d-ed.node');await m.mouse.dblclick(x,y);await m.waitForTimeout(250);console.log(n,'del',JSON.stringify(await info()));
await ctx.close();}
console.log('errs',errs);await b.close();})();
