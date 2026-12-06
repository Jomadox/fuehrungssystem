const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(e.message));m.on('dialog',d=>d.accept());
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(400);
await m.evaluate(()=>{const e=([...document.querySelectorAll('#fk .u-ic [data-uid]')].find(x=>x.innerHTML.includes('<title>Ambos'))||[...document.querySelectorAll('#fk .u-ic')].find(x=>x.innerHTML.includes('<title>Ambos')));e.dispatchEvent(new MouseEvent('click',{bubbles:true}))});await m.waitForTimeout(300);
console.log(w,'del btn own',await m.evaluate(()=>!!document.querySelector('#sheet [data-delunit]')));const n=await m.evaluate(()=>D.zuege.length);await m.keyboard.press('Delete');await m.waitForTimeout(300);console.log(w,'zuege after Delete',n,await m.evaluate(()=>D.zuege.length));
await m.evaluate(()=>{const x=document.getElementById('sh-x');x&&x.click()});await m.waitForTimeout(200);
await m.evaluate(()=>document.getElementById('fk-set').click());await m.waitForTimeout(300);
await m.selectOption('#sheet [data-set=layer]','ch.swisstopo.swissimage');await m.waitForTimeout(400);
console.log(w,'layer',await m.evaluate(()=>D.meta.karteLayer+' '+[...document.querySelectorAll('#fk .leaflet-tile')].slice(0,1).map(i=>i.src.split('/')[4]).join()));
await m.evaluate(()=>document.querySelector('#sheet .kt-row').scrollIntoView({block:'center'}));await m.waitForTimeout(200);await m.screenshot({path:'set4_'+w+'.png'});
await m.evaluate(()=>roleDlg());await m.waitForTimeout(400);await m.screenshot({path:'rd_'+w+'.png'});}
console.log(errs);await b.close()})();
