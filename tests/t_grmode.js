const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>localStorage.setItem('fuehrungssystem_modus_v1','gr'));await m.reload();await m.waitForTimeout(800);
console.log(w,await m.evaluate(()=>GR_MODE+' '+document.body.innerText.slice(0,120).replace(/\n/g,' | ')));
const tabs=await m.locator('#gr-tabs [data-gtab]').all();for(const b2 of tabs){try{await b2.click({timeout:1000});await m.waitForTimeout(200)}catch(e){}}}
console.log(errs);await b.close()})();
