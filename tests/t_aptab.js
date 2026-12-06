const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(w+e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));
const setup=n=>m.evaluate(n=>{setRole('bm');D=demoData();D.befehle=[];for(let i=0;i<n.length;i++){const id='tap'+i;D.termine.push(NEW({id,datum:D.meta.tag,von:'0'+(8+i)+':00',bis:'14:00',element:'kp',kategorie:'Einsatz',taetigkeit:'P'+i,ort:'',abhaengig:''}));D.befehle.push(NEW({id:'bef|'+id,ap:{teil:[],a:{},vars:[{id:'v'+i,n:'Variante 1'}],p:{},fin:n[i]}}));}currentTab='pend';document.body.classList.remove('fk-full');touch();render();},n);
const tab=()=>m.evaluate(()=>!!document.querySelector('#fk-ftabs [data-ft="akt"]'));
await setup([]);await m.waitForTimeout(400);console.log(w,'0:',await tab());
await setup([true]);await m.waitForTimeout(400);console.log(w,'nur fin:',await tab());
await setup([false,true]);await m.waitForTimeout(400);console.log(w,'1 offen:',await tab());await m.click('#fk-ftabs [data-ft="akt"]');await m.waitForTimeout(500);
console.log(w,' ->',await m.evaluate(()=>currentTab+' ap='+ui.ap+' full='+document.body.classList.contains('fk-full')+' pop='+!!document.getElementById('ap-pop')+' tab='+!!document.querySelector('#fk-ftabs [data-ft="akt"]')));
await m.evaluate(()=>document.querySelector('#fk-ftabs [data-ft="karte"]').click());await m.waitForTimeout(400);
await setup([false,false,true]);await m.waitForTimeout(400);await m.click('#fk-ftabs [data-ft="akt"]');await m.waitForTimeout(400);
console.log(w,'2 offen ->',await m.evaluate(()=>currentTab+' pop='+(document.getElementById('ap-pop')||{querySelectorAll:()=>[]}).querySelectorAll('.ap-li').length));}
console.log(errs);await b.close()})();
