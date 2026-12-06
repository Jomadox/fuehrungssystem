const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(400);
await m.evaluate(()=>{currentTab='verband';ui.glMode='gl';ui.egOpen={};D.zuege.forEach(z=>ui.egOpen[z.id]=true);render()});await m.waitForTimeout(300);
console.log(w,await m.evaluate(()=>{const b=document.querySelector('[data-addgr]');const card=b.closest('.zug-card');const lst=card.querySelector('.gr-list');return 'afterList '+(lst.getBoundingClientRect().bottom<=b.getBoundingClientRect().top)+' lastChild '+(card.lastElementChild===b)}));
const z=await m.evaluate(()=>D.zuege[0].gruppen.length);await m.evaluate(()=>document.querySelector('[data-addgr]').click());await m.waitForTimeout(300);console.log(w,'gr',z,'->',await m.evaluate(()=>D.zuege[0].gruppen.length));}
console.log(errs);await b.close()})();
