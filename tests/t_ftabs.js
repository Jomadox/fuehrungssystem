const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(500);
await m.evaluate(()=>{const e=([...document.querySelectorAll('#fk .u-ic [data-uid]')].find(x=>x.innerHTML.includes('<title>Ambos</title>'))||[...document.querySelectorAll('#fk .u-ic')].find(x=>x.innerHTML.includes('<title>Ambos</title>')));e.dispatchEvent(new MouseEvent('click',{bubbles:true}))});await m.waitForTimeout(300);
await m.click('#sheet .stk-go .stk-h');await m.waitForTimeout(400);
const st=()=>m.evaluate(()=>{const f=document.getElementById('fk-ftabs');const r=f.getBoundingClientRect();return [currentTab,ui.glMode,f.hidden,[...f.querySelectorAll('button')].map(b=>b.textContent+(b.classList.contains('on')?'*':'')).join(' '),Math.round(r.width),Math.round(r.bottom)].join(' | ')});
console.log(w,'status',await st());
for(const k of ['gl','zeit','komp','sel','kraft']){await m.click('#fk-ftabs [data-ft="'+k+'"]');await m.waitForTimeout(400);console.log(w,k,await st(),await m.evaluate(()=>(ui.calFilter||'')+' '+JSON.stringify(ui.stM||{})));if(k==='zeit')await m.screenshot({path:'rev/ftabs_zeit_'+w+'.png'});if(k==='gl')await m.screenshot({path:'rev/ftabs_gl_'+w+'.png'});}
await m.click('#fk-ftabs [data-ft="karte"]');await m.waitForTimeout(300);console.log(w,'karte',await m.evaluate(()=>document.getElementById('fk-ftabs').hidden+' '+document.body.classList.contains('fk-full')));}
console.log(errs);await b.close()})();
