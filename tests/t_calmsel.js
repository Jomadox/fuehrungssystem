const {chromium}=require('./pw');
(async()=>{const b=await chromium.launch();const errs=[];
const m=await (await b.newContext({viewport:{width:1400,height:850}})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));
await m.evaluate(()=>{setRole('bm');D=demoData();touch();currentTab='termine';D.meta.tag='2026-10-19';render();});await m.waitForTimeout(600);
const ids=await m.evaluate(()=>[...document.querySelectorAll('.cal-ev[data-carry="0"]')].filter(e=>e.offsetWidth>60).slice(0,2).map(e=>e.dataset.id));
const st=()=>m.evaluate(ids=>ids.map(id=>{const t=D.termine.find(x=>x.id===id);return t.datum+' '+t.von+'-'+t.bis}).join(' | ')+' sel='+document.querySelectorAll('.cal-ev.msel').length,ids);
console.log('vor',await st());
for(const id of ids){const r=await m.locator(`.cal-ev[data-id="${id}"]`).boundingBox();await m.keyboard.down('Shift');await m.mouse.click(r.x+20,r.y+10);await m.keyboard.up('Shift');await m.waitForTimeout(200);}
console.log('markiert',await st(),JSON.stringify(await m.evaluate(()=>[...ui.calSel])));
const r=await m.locator(`.cal-ev[data-id="${ids[0]}"]`).boundingBox();await m.mouse.move(r.x+20,r.y+10);await m.mouse.down();await m.mouse.move(r.x+20+HW(),r.y+10,{steps:6});await m.mouse.up();await m.waitForTimeout(300);
function HW(){return 0}
const hw=await m.evaluate(()=>HOUR_W);
await m.mouse.move(r.x+20,r.y+10);await m.mouse.down();await m.mouse.move(r.x+20+hw,r.y+10,{steps:6});await m.mouse.up();await m.waitForTimeout(300);
console.log('verschoben +1h',await st());
await m.keyboard.press('Control+c');const n0=await m.evaluate(()=>D.termine.length);
const c=await m.locator('.cal-col').nth(3).boundingBox();await m.mouse.move(c.x+hw*4,c.y+5);await m.keyboard.press('Control+v');await m.waitForTimeout(300);
console.log('eingefügt',await m.evaluate(n0=>D.termine.length-n0,n0),'neu markiert',await m.evaluate(()=>ui.calSel.size));
await m.keyboard.press('Escape');await m.waitForTimeout(200);console.log('esc',await m.evaluate(()=>document.querySelectorAll('.cal-ev.msel').length));
console.log('Fehler',errs);await b.close();})();
