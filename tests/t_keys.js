const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];const [w,h]=[1400,850];const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(e.message));m.on('dialog',d=>d.accept());
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(500);
const nR=()=>m.evaluate(()=>D.lage.length+'/'+(D.linien||[]).length);
console.log('start',await nR());
// rotes Element finden
const box=await m.evaluate(()=>{const e=[...document.querySelectorAll('#fk .u-ic')].find(x=>/#f5a3a3|rot/i.test(x.innerHTML)||x.innerHTML.includes('Gegner'));const r=e.getBoundingClientRect();return [r.x+32,r.y+32]});
await m.mouse.click(box[0],box[1]);await m.waitForTimeout(300);
console.log('sel',await m.evaluate(()=>!!document.querySelector('#sheet .r-bem')));
await m.mouse.move(700,500);await m.keyboard.press('Control+c');await m.keyboard.press('Control+v');await m.waitForTimeout(300);console.log('paste',await nR(),await m.evaluate(()=>!!document.querySelector('#sheet .r-bem')));
await m.keyboard.press('Delete');await m.waitForTimeout(300);console.log('del',await nR(),await m.evaluate(()=>!!document.querySelector('#sheet .r-bem')));
// Ctrl-Ziehen
await m.keyboard.down('Control');await m.mouse.move(box[0],box[1]);await m.mouse.down();await m.mouse.move(box[0]+80,box[1]+60,{steps:8});await m.mouse.up();await m.keyboard.up('Control');await m.waitForTimeout(400);
console.log('ctrldrag',await nR());
// normales Ziehen verschiebt
const b2=await m.evaluate(()=>{const e=[...document.querySelectorAll('#fk .u-ic.sel')][0];const r=e.getBoundingClientRect();return [r.x+32,r.y+32]});
await m.mouse.move(b2[0],b2[1]);await m.mouse.down();await m.mouse.move(b2[0]+60,b2[1]-40,{steps:8});await m.mouse.up();await m.waitForTimeout(400);console.log('drag',await nR());
// Eingabefeld: Backspace löscht nicht
await m.click('#sheet .r-bem');await m.keyboard.press('Backspace');await m.waitForTimeout(200);console.log('input bs',await nR());
console.log(errs);await b.close()})();
