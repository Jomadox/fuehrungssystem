const {chromium,devices}=require('./pw');
(async()=>{const b=await chromium.launch();const errs=[];
for (const [n,o] of [['pc',{viewport:{width:1400,height:850}}],['m',devices['iPhone 13']]]){
const ctx=await b.newContext(o);const m=await ctx.newPage();m.on('pageerror',e=>errs.push(n+': '+e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));
await m.evaluate(()=>{try{setRole('kp')}catch(e){};D=demoData();touch();currentTab='pend';ui.fuPend=false;render()});await m.waitForTimeout(500);
const st=()=>m.evaluate(()=>({role:ROLE,mk:document.querySelectorAll('#fk .u-ic').length,zuege:D.zuege.length,gr:D.zuege[1].gruppen.length,lage:D.lage.filter(l=>l.aktiv!==false&&!l.rahmen&&l.x!=null&&l.partei!=='Blau').length}));
console.log(n,'kp',await st());await m.screenshot({path:'fk/r_'+n+'_kp.png'});
await m.evaluate(()=>document.querySelector('#fk-ftabs [data-ft="karte"]').click());await m.waitForTimeout(200);console.log(n,'rolestatus',await m.evaluate(()=>document.querySelector('#fk #sh-name').textContent));await m.evaluate(()=>{setRole(D.zuege[1].id)});await m.waitForTimeout(300);console.log(n,'zfhr',await st());await m.evaluate(()=>document.querySelector('#fk-ftabs [data-ft="karte"]').click());await m.waitForTimeout(200);console.log(n,'rolestatus',await m.evaluate(()=>document.querySelector('#fk #sh-name').textContent));await ctx.close();continue;
await m.click('#fk .rmenu [data-role="'+await m.evaluate(()=>D.zuege[1].id)+'"]');await m.waitForTimeout(400);
console.log(n,'zfhr',await st(), await m.evaluate(()=>ROLE===D.zuege[1].id));await m.screenshot({path:'fk/r_'+n+'_z.png'});
await m.evaluate(()=>document.querySelector('#fk-ftabs [data-ft="karte"]').click());await m.click('#fk .rmenu [data-role="kp"]');await m.waitForTimeout(300);console.log(n,'back',await st());
await ctx.close();}
console.log('errs',errs);await b.close();})();
