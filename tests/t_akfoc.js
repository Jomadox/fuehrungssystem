const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render()});await m.waitForTimeout(500);
await m.click('#fk-ftabs [data-ft="komp"]');await m.waitForTimeout(600);
const st=()=>m.evaluate(()=>[ui.ausbZug,ui.ausbGr,ui.ausbKat,document.querySelectorAll('#view select').length,(document.querySelector('.ak-h2')||{}).innerText,document.querySelectorAll('#view table.ak-ovt').length?'ov':'det'].join(' | '));
console.log(w,'start',await st());
if(w>700){await m.evaluate(()=>{ui.ausbZug='all';ui.ausbGr='all';ui.ausbKat='all';render()});await m.waitForTimeout(300);
await m.click('[data-akfoc]:not([data-akfoc$="|"]) >> nth=2');await m.waitForTimeout(400);console.log(w,'gruppe',await st());await m.screenshot({path:'rev/akfoc'+w+'g.png'});
await m.click('[data-akback]');await m.waitForTimeout(400);console.log(w,'zurück',await st());
await m.click('[data-akfoc$="|"] >> nth=1');await m.waitForTimeout(400);console.log(w,'zug',await st());
await m.click('.ak-ovh >> nth=4');await m.waitForTimeout(400);console.log(w,'kat',await st());await m.screenshot({path:'rev/akfoc'+w+'k.png'});
await m.click('[data-akback]');await m.waitForTimeout(400);console.log(w,'zurück',await st());await m.screenshot({path:'rev/akfoc'+w+'.png'});}}
console.log(errs);await b.close()})();
