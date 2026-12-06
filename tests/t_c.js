const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(w+' '+e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(500);
for(const ft of ['zeit','gl','komp','kraft','karte']){const bt=await m.$('#fk-ftabs [data-ft="'+ft+'"]');if(!bt){console.log(w,ft,'nobtn');continue}await bt.click();await m.waitForTimeout(500);
console.log(w,ft,await m.evaluate(()=>{const F=document.getElementById('fk-ftabs');const r=F.getBoundingClientRect();return currentTab+' full='+document.body.classList.contains('fk-full')+' top='+document.body.classList.contains('fk-aptop')+' y='+Math.round(r.top)+' x='+Math.round(r.left)+' w='+Math.round(r.width)+' inHdr='+!!F.closest('header')+' glk='+!!document.querySelector('.kdo-c .gl-kdo select')+' glh2='+!!document.querySelector('h2+.gl-bm')}));
if(ft==='gl')await m.screenshot({path:'rev/glk_'+w+'.png'});if(ft==='zeit')await m.screenshot({path:'rev/zt_'+w+'.png'});}}
console.log(errs);await b.close()})();
