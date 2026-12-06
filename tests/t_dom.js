const {chromium}=require('./pw');
(async()=>{const b=await chromium.launch();const m=await (await b.newContext({viewport:{width:1400,height:850}})).newPage();
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));
await m.evaluate(()=>{try{setRole('bm')}catch(e){};D=demoData();touch()});
for(const t of ['verband','termine','ausbildung','kader']){console.log(t,await m.evaluate(t=>{currentTab=t;ui.glMode='status';render();const h=document.querySelector('#view h2');return h?h.outerHTML.slice(0,80)+' | parent '+h.parentElement.className+' | next '+(h.nextElementSibling&&h.nextElementSibling.className):'noh2'},t));}
await b.close();})();
