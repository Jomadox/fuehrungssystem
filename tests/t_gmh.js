const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const m=await (await b.newContext({viewport:{width:1400,height:850}})).newPage();
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(500);
await m.evaluate(()=>document.querySelector('#fk-ftabs [data-ft="kraft"]').click());await m.waitForTimeout(500);
console.log(await m.evaluate(()=>[...document.querySelectorAll('.gm-h')].filter(e=>e.offsetParent).length+'/'+document.querySelectorAll('.gm-h').length));await b.close()})();
