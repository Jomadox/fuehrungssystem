const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h] of [[1400,850],[390,844]]){const m=await (await b.newContext({viewport:{width:w,height:h}})).newPage();m.on('pageerror',e=>errs.push(w+': '+e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));
const info=await m.evaluate(()=>{setRole('bm');D=demoData();const z=D.zuege.find(z=>/Ambos/.test(z.name));const d=new Date(),p=n=>String(n).padStart(2,'0'),day=d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate()),H=d.getHours();
 z.gruppen.forEach((g,i)=>{const r=D.systeme[g.id]||(D.systeme[g.id]={bem:''});{const p0=D.personen.find(p=>p.gruppeId===g.id);if(p0){D.ausb=D.ausb||[];D.ausb.push({id:ausbId(p0.id,i===1?'1.3.3.2':'1.3.3.1'),pid:p0.id,thema:i===1?'1.3.3.2':'1.3.3.1',st:'ok'});}}r.mi={lmg:2,rgw:2,mStgw:1200,mLmg:800,mHg:16,mRgw:3,mSpr:4,mtf:1,km:300,san:1};});
 const g0=z.gruppen[0];D.systeme[g0.id].miIst={mRgw:0,km:120};const ps=D.personen.filter(p=>p.gruppeId===g0.id);ps[0].status='verletzt (nicht selbständig)';ps[1].status='verletzt (selbständig)';
 D.termine.push({id:'tl1',datum:day,von:p((H+1)%24)+':00',bis:p((H+3)%24)+':00',element:z.id,kategorie:'Einsatz',taetigkeit:'Sperre Brücke',leistung:'sperren',ort:'F7',abhaengig:''},{id:'tl2',datum:day,von:p((H+4)%24)+':00',bis:p((H+5)%24)+':00',element:z.id,kategorie:'Ruhe',taetigkeit:'Ruhe',ort:'',abhaengig:''},{id:'tl3',datum:day,von:p((H+5)%24)+':00',bis:p((H+6)%24)+':00',element:z.id,kategorie:'WEB',taetigkeit:'WEB',ort:'',abhaengig:''});
 D.meta.miPers=0;miMig(D);touch();render();const R=lstEval('zug',z.id),Rg=lstEval('gr',g0.id);return {B:R.B,W:R.W,auf:R.aufC+' '+R.aufOk,gB:Rg.B,gW:Rg.W,meld:lstMeld('Z Ambos',R),gmeld:lstMeld(g0.name,Rg),kp:(r=>r.B+'/'+r.W)(lstEval('kp','kp')),mx:viewSystemeMx().length,mob:viewSystemeMob().length,stoff:STOFF().length,zid:z.id};});
console.log(w,JSON.stringify(info,null,1));
await m.evaluate(zid=>{const e=document.querySelector('#fk [data-uid="'+zid+'"]')||[...document.querySelectorAll('#fk .u-ic')].find(x=>x.innerHTML.includes(zid));e.dispatchEvent(new MouseEvent('click',{bubbles:true}))},info.zid);await m.waitForTimeout(300);
console.log(' sheet',await m.evaluate(()=>(document.querySelector('#sheet .lst-b')||{}).textContent?.replace(/\s+/g,' ').slice(0,200)));
await m.screenshot({path:'rv/lst_sheet_'+w+'.png'});
await m.evaluate(()=>{const s=document.querySelector('#sheet .stk[data-full], #sheet [data-full="kraft"]');s&&s.click();});await m.waitForTimeout(600);
await m.screenshot({path:'rv/lst_full_'+w+'.png',fullPage:false});
await m.evaluate(()=>{const v=document.querySelector('.lst-cards')||document.querySelector('.lst-b');v&&v.scrollIntoView();});await m.waitForTimeout(200);await m.screenshot({path:'rv/lst_full2_'+w+'.png'});
console.log(' full', await m.evaluate(()=>document.body.classList.contains('fk-full')+' rows:'+document.querySelectorAll('table.mx tr').length+' cards:'+document.querySelectorAll('.lst-card').length));
}
console.log('ERR',errs);await b.close()})();
