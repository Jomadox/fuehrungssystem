const {chromium}=require('./pw');
(async()=>{const b=await chromium.launch();const errs=[];let bad=0;
const sz=m=>m.evaluate(()=>[...new Set([...document.querySelectorAll('#fk .sg-grid:not(.sg-art) .sg-b:not(.sg-all)')].map(x=>{const r=x.getBoundingClientRect();return Math.round(r.width)+'x'+Math.round(r.height)}))]);
for(const vp of [{width:1400,height:850},{width:390,height:844}]){
const m=await (await b.newContext({viewport:vp})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));
await m.evaluate(()=>{try{setRole('bm')}catch(e){};D=demoData();touch();currentTab='pend';ui.fuPend=false;render()});await m.waitForTimeout(400);
await m.click('#fk #add-b');await m.waitForTimeout(150);
if(!await m.$('#fk [data-sgmod="dro"]')){await m.click('#fk [data-sgall]');await m.waitForTimeout(100);}
await m.click('#fk [data-sgmod="dro"]');await m.waitForTimeout(100);
const u=await m.evaluate(()=>[document.querySelector('#fk [data-sgmod="dro"]').classList.contains('on'),document.querySelector('#fk [data-sgmod="dro"] span').textContent]);
const us=await sz(m);
await m.click('#fk [data-sgfn="p-fz"]');await m.waitForTimeout(100);await m.click('#fk [data-sgpm="drohne"]');await m.waitForTimeout(100);
const f=await m.evaluate(()=>[document.querySelector('#fk [data-sgpm="drohne"]').classList.contains('on'),document.querySelector('#fk [data-sgpm="drohne"] span').textContent]);
const fs=await m.evaluate(()=>[...document.querySelectorAll('#fk .sg-grid:not(.sg-art) .sg-b')].map(x=>{const r=x.getBoundingClientRect();return x.dataset.sgpm+':'+Math.round(r.top)+':'+Math.round(r.width)+'x'+Math.round(r.height)}));
console.log(vp.width,'unit',u,us,'fz',f,fs);
if(!u[0]||!f[0]||us.length!==1||new Set(fs.map(x=>x.split(':').pop().split('x')[0])).size!==1)bad=1;
}
console.log('errs',errs);await b.close();if(bad||errs.length)process.exit(1);})();
