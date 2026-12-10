const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(600);
console.log(w,'tabs',await m.evaluate(()=>[...document.querySelectorAll('#fk-ftabs button')].map(b=>b.textContent+(b.classList.contains('on')?'*':'')).join(' ')+' hidden='+document.getElementById('fk-ftabs').hidden));
await m.screenshot({path:'rev/menu'+w+'a.png'});
await m.click('#fk-ftabs [data-ft="kraft"]');await m.waitForTimeout(500);
console.log(w,'sheet',await m.evaluate(()=>{const s=document.getElementById('sheet'),r=s.getBoundingClientRect();return [s.hidden,Math.round(r.top),Math.round(r.height),document.querySelectorAll('#sheet>.mtabs').length,document.querySelector('#fk-ftabs .on')?.textContent].join(' ')}));
await m.screenshot({path:'rev/menu'+w+'b.png'});
await m.click('#fk-ftabs [data-ft="kraft"]');await m.waitForTimeout(600);
console.log(w,'gl',await m.evaluate(()=>currentTab+' '+ui.glMode+' '+document.querySelector('#fk-ftabs .on')?.textContent));
await m.click('#fk-ftabs [data-ft="karte"]');await m.waitForTimeout(600);
console.log(w,'back',await m.evaluate(()=>currentTab+' '+document.querySelector('#fk-ftabs .on')?.textContent));
await m.evaluate(()=>roleDlg(false));await m.waitForTimeout(400);
console.log(w,'role',await m.evaluate(()=>!document.getElementById('qr-modal').hidden&&document.querySelectorAll('.rd-b').length));
await m.screenshot({path:'rev/menu'+w+'c.png'});
await m.evaluate(()=>qrClose());await m.click('#fk-set');await m.waitForTimeout(400);
console.log(w,'set rolle',await m.evaluate(()=>document.querySelectorAll('#sheet .rlsec .rl-b').length));
}
console.log(errs);await b.close()})();
