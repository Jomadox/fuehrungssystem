const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(e.message));m.on('dialog',d=>d.accept());
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(400);
await m.evaluate(()=>{currentTab='verband';ui.glMode='status';ui.statZug=null;ui.zkOpen={};D.zuege.forEach(z=>ui.zkOpen[z.id]=true);ui.stM={z:D.zuege[0].id};render()});await m.waitForTimeout(300);
const n=await m.evaluate(()=>D.zuege.length);await m.hover('[data-delzug]');await m.click('[data-delzug]');await m.waitForTimeout(300);console.log(w,'zuege',n,'->',await m.evaluate(()=>D.zuege.length));}
console.log(errs);await b.close()})();
