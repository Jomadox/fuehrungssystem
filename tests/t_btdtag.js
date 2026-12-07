const {chromium,devices}=require('./pw');
(async()=>{const b=await chromium.launch();const errs=[];
for (const [n,o] of [['pc',{viewport:{width:1400,height:850}}],['m',devices['iPhone 13']]]){
const ctx=await b.newContext(Object.assign({acceptDownloads:true},o));const m=await ctx.newPage();m.on('pageerror',e=>errs.push(n+': '+e.message));m.on('dialog',d=>{console.log(n,'dialog',d.message());d.dismiss()});
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));
await m.evaluate(()=>{setRole('bm');D=demoData();D.meta.btrMail={DOJ:'doj@example.ch',HUJ:'huj@example.ch'};touch();render();});await m.waitForTimeout(400);
await m.evaluate(()=>{ if (typeof FK!=='undefined' && FK.view) FK.view(false); currentTab='termine';D.meta.tag='2026-10-19';ui.calDays=window.innerWidth<700?1:3;render();});await m.waitForTimeout(400);
const z=await m.evaluate(()=>{const c={};dayItems(D.meta.tag).forEach(x=>{const l=laneOf(x.t.element);c[l]=(c[l]||0)+1});return calLanes().map(l=>l.id).filter(l=>l!=='kp'&&c[l]).sort((a,b)=>c[b]-c[a])[0]}), d=await m.evaluate(()=>D.meta.tag);
console.log(n,'btd-Knöpfe',await m.evaluate(()=>document.querySelectorAll('[data-btd]').length));
await m.click(`[data-btd="${d}|${z}"]`);await m.waitForTimeout(200);
console.log(n,'pop',await m.evaluate(()=>[...document.querySelectorAll('#btd-pop .btb-b')].map(x=>x.textContent).join(',')));
await m.click(`#btd-pop [data-btdk$="|DOJ"]`);await m.waitForTimeout(300);
console.log(n,'tag',JSON.stringify(await m.evaluate(()=>D.meta.btrTag)),'termine',await m.evaluate(([d,z])=>dayItems(d).filter(x=>laneOf(x.t.element)===z).map(x=>x.t.betreuung).join(','),[d,z]));
console.log(n,'neu',await m.evaluate(([d,z])=>NEW({id:'tx',datum:d,von:'10:00',element:z}).betreuung,[d,z]));
const [dl]=await Promise.all([m.waitForEvent('download',{timeout:3000}).catch(()=>null),m.click(`[data-btdday="${d}"]`)]);
if(dl){const p=await dl.path();const t=require('fs').readFileSync(p,'utf8');console.log(n,'eml',dl.suggestedFilename(),/To: doj@example.ch/.test(t),(t.match(/BEGIN:VEVENT/g)||[]).length? 'ics':'', t.length);
 const body=t.split('base64\r\n\r\n')[1].split('\r\n\r\n')[0];console.log(Buffer.from(body.replace(/\r\n/g,''),'base64').toString().slice(0,400));}
else console.log(n,'mailto', await m.evaluate(()=>1));
// abwählen
await m.click(`[data-btd="${d}|${z}"]`);await m.waitForTimeout(200);await m.click(`#btd-pop [data-btdk$="|DOJ"]`);await m.waitForTimeout(300);
console.log(n,'ab',JSON.stringify(await m.evaluate(()=>D.meta.btrTag)),await m.evaluate(([d,z])=>dayItems(d).filter(x=>laneOf(x.t.element)===z).map(x=>x.t.betreuung||'-').join(','),[d,z]));
// mehrtägig
await m.evaluate(([d,z])=>{const t=NEW({id:'tmd',datum:d,von:'08:00',bis:'12:00',element:z,kategorie:'Einsatz',taetigkeit:'Mehrtag',ort:'',abhaengig:''});D.termine.push(t);ui.editTermin='tmd';touch();render();},[d,z]);await m.waitForTimeout(300);
await m.evaluate(()=>document.querySelector('[data-tmdur="tmd|md"]').click());await m.waitForTimeout(200);
await m.evaluate(()=>document.querySelector('[data-tmdur="tmd|md"]').click());await m.waitForTimeout(200);
console.log(n,'md',await m.evaluate(()=>{const t=D.termine.find(x=>x.id==='tmd');return t.datum+'..'+t.bisDatum+' '+t.von+'-'+t.bis+' btn '+document.querySelector('[data-tmdur="tmd|md"]').textContent+' inp '+!!document.querySelector('[data-key="bisDatum"]')}));
console.log(n,'tage',await m.evaluate(d=>[0,1,2,3].map(k=>{const x=dayItems(addDays(d,k)).find(x=>x.t.id==='tmd');return x?x.s+'/'+x.e+(x.carry?'c':''):'-'}).join(' '),d));
await m.evaluate(()=>{ui.editTermin=null;render()});await m.waitForTimeout(200);
console.log(n,'evs',await m.evaluate(()=>document.querySelectorAll('[data-id="tmd"]').length));
await m.evaluate(()=>document.querySelector('[data-tmdur="tmd|60"]')?.click());
}
console.log('Fehler',errs);await b.close();})();
