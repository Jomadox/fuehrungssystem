const {chromium,devices}=require('./pw');
(async()=>{const b=await chromium.launch();const errs=[];
for (const [n,o] of [['pc',{viewport:{width:1400,height:850}}],['m',devices['iPhone 13']]]){
const ctx=await b.newContext(o);const m=await ctx.newPage();m.on('pageerror',e=>errs.push(n+': '+e.message));m.on('console',c=>{if(c.type()==='error'&&!/403|Failed to load/.test(c.text()))errs.push(n+' c: '+c.text())});
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));
await m.evaluate(()=>{try{setRole('bm')}catch(e){};D=demoData();touch();currentTab='pend';ui.fuPend=false;render()});await m.waitForTimeout(600);
await m.screenshot({path:'fk/f_'+n+'_0.png'});
const mk=await m.$$('#fk .u-ic');console.log(n,'markers',mk.length);
await m.evaluate(n=>{const e=([...document.querySelectorAll('#fk .u-ic [data-uid]')].find(x=>x.innerHTML.includes('<title>'+n+'</title>'))||[...document.querySelectorAll('#fk .u-ic')].find(x=>x.innerHTML.includes('<title>'+n+'</title>')));e.dispatchEvent(new MouseEvent('click',{bubbles:true}))},'Canale');await m.waitForTimeout(300);
await m.screenshot({path:'fk/f_'+n+'_1.png'});
console.log(n, await m.evaluate(()=>({sheet:!document.querySelector('#fk #sheet').hidden, title:(document.querySelector('#fk #sh-name')||{}).textContent, lanes:document.querySelectorAll('#fk .tl-row').length})));
await ctx.close();}
console.log('errs',errs);await b.close();})();
