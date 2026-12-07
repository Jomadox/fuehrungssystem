const {chromium,devices}=require('./pw');
(async()=>{const b=await chromium.launch();const errs=[];let bad=0;const ok=(c,t)=>{console.log(c?'ok':'FALSCH',t);if(!c)bad++;};
for (const [n,o] of [['pc',{viewport:{width:1400,height:850}}],['m',devices['iPhone 13']]]){
const ctx=await b.newContext(o);const m=await ctx.newPage();m.on('pageerror',e=>errs.push(n+': '+e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));
await m.evaluate(()=>{localStorage.setItem('fkZl','1');setRole('bm');D=demoData();const d=new Date(),tg=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');D.meta.tag=tg;
 D.termine=D.termine.filter(t=>t.datum!==tg);D.zuege.forEach((z,i)=>D.termine.push(NEW({id:'zl'+i,datum:tg,von:'00:00',bis:'23:59',element:z.id,kategorie:i%2?'Einsatz':'Ausbildung',taetigkeit:'Tätigkeit '+z.name,ort:'',abhaengig:''})));
 D.termine.push(NEW({id:'zlk',datum:tg,von:'00:00',bis:'23:59',element:'kp',kategorie:'Rapport',taetigkeit:'Rapport Kp',ort:'',abhaengig:''}));touch();FK.open('u:kp');});await m.waitForTimeout(600);
const s=await m.evaluate(()=>({zl:!!document.querySelector('#sheet .zl'),cols:document.querySelectorAll('#sheet .zl-c').length,bars:document.querySelectorAll('#sheet .zl-t').length,now:!!document.querySelector('#sheet .zl-now'),nx:!!document.querySelector('#sheet .stc.nx'),w:document.querySelector('#sheet .zl')?.getBoundingClientRect().width,sw:document.querySelector('#sheet').getBoundingClientRect().width,txt:document.querySelector('#sheet .zl-t span')?.textContent}));
console.log(n,JSON.stringify(s));
ok(s.zl&&s.cols===1+await m.evaluate(()=>D.zuege.length)&&s.bars===s.cols&&s.now&&!s.nx,n+' Zeitleisten sichtbar');ok(s.w<=s.sw,n+' passt in Blatt');
const ord=await m.evaluate(()=>[...document.querySelector('#sheet .stv').children].map(e=>e.classList.contains('lst-auf')||e.classList.contains('stc')?'A':e.classList.contains('stk')?'M':e.classList.contains('zl')?'Z':'').filter(Boolean).join(''));console.log(n,'Reihenfolge',ord);ok(/^A?MZ$/.test(ord),n+' Reihenfolge Auftrag, Mittel, Zeitleiste');
await m.click('#sheet [data-zltog]');await m.waitForTimeout(200);
ok(!(await m.$('#sheet .zl-g'))&&!!(await m.$('#sheet .zl-off [data-zltog]')),n+' ausgeblendet');ok(await m.evaluate(()=>localStorage.getItem('fkZl'))==='0',n+' gemerkt');
await m.click('#sheet [data-zltog]');await m.waitForTimeout(200);ok(!!(await m.$('#sheet .zl-g')),n+' wieder ein');
await m.click('#sheet .zl-t[data-tfull="zl1"]');await m.waitForTimeout(500);
ok(await m.evaluate(()=>currentTab)==='termine'&&await m.evaluate(()=>document.body.classList.contains('fk-full')),n+' Balken öffnet Zeitplan');
await ctx.close();}
console.log('Fehler',errs);if(bad||errs.length)process.exit(1);await b.close();})();
