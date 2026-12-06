const {chromium,devices}=require('./pw');(async()=>{const b=await chromium.launch();const er=[];
for (const o of [{viewport:{width:1400,height:850}},devices['iPhone 13']]){const g=await (await b.newContext(o)).newPage();g.on('pageerror',e=>er.push(e.message));
await g.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await g.waitForTimeout(800);
console.log(await g.evaluate(()=>[D.zuege.map(z=>z.name).join(),D.termine.length,D.lage.length,(D.linien||[]).length,D.personen.length,!!D.karte,currentTab,!document.getElementById('fk').hidden]));
await g.evaluate(()=>roleDlg(true));await g.click('[data-setrole="kp"]');await g.waitForTimeout(300);await g.click('#fk #fk-role');await g.waitForTimeout(300);await g.screenshot({path:'fresh_'+(o.viewport?'pc':'m')+'.png'});}
console.log(er);await b.close()})()
