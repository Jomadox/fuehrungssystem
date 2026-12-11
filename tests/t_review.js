const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(500);
const s=async n=>{await m.waitForTimeout(350);await m.screenshot({path:`rv/${w}_${n}.png`});};
const cl=async q=>{await m.evaluate(q=>{const e=document.querySelector(q);e&&e.click()},q);};
await s('01map');
await cl('#fk #add-b');await s('02verband');await cl('#np-x');
await cl('#fk #add-r');await s('03gegner');await cl('#np-x');
await cl('#sheet .sh-x');const dr=await m.evaluate(()=>{const e=[...document.querySelectorAll('#fk header button')].find(x=>/Zeichnen/.test(x.textContent));if(e){e.click();return 1}});await s('04zeichnen');await cl('#sheet .sh-x');
await cl('#fk #fk-set');await cl('#set-prt');await s('05print');await cl('#sheet .sh-x');
await cl('#fk #fk-set');await s('06set');await cl('#sheet .sh-x');
await cl('#fk #fk-set');await cl('#set-help');await s('07help');await cl('#help-x');
await cl('#fk .ck-t');await s('08zeit');await cl('#fk .ck-d');await s('09datum');await m.mouse.click(w/3,h*0.6);
await m.evaluate(()=>{const e=([...document.querySelectorAll('#fk .u-ic [data-uid]')].find(x=>x.innerHTML.includes('<title>Ambos'))||[...document.querySelectorAll('#fk .u-ic')].find(x=>x.innerHTML.includes('<title>Ambos')));e&&e.dispatchEvent(new MouseEvent('click',{bubbles:true}))});await s('10gruppe');
await m.evaluate(()=>{const e=[...document.querySelectorAll('#fk .u-ic')].find(x=>x.innerHTML.includes('<title>4')||/rot|Rot/.test(x.className));});
for(const t of ['gl','zeit','komp','sel']){await cl(`#sheet [data-mt="${t}"]`);await s('11full_'+t);await cl('#fk-full-x');}
await cl('#sheet .mt-full');await s('12status_full');await cl('#fk-full-x');
}
console.log(errs);await b.close()})();
