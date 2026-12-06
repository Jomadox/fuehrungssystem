const {chromium}=require('./pw');const fs=require('fs');(async()=>{const b=await chromium.launch();const H='file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html');
const p=await (await b.newContext({viewport:{width:1440,height:900},acceptDownloads:true})).newPage();const er=[];p.on('pageerror',e=>er.push(e.message));p.on('dialog',d=>d.accept());
await p.goto(H);await p.evaluate(()=>{try{setRole('kp')}catch(e){};D=demoData();touch();render()});await p.waitForTimeout(400);
fs.writeFileSync('full.json',await p.evaluate(()=>JSON.stringify(exportObj())));
const g=await (await b.newContext({viewport:{width:390,height:800},acceptDownloads:true})).newPage();g.on('pageerror',e=>er.push('G:'+e.message));g.on('dialog',d=>d.accept());
await g.goto(H);await g.waitForTimeout(300);await g.evaluate(()=>roleDlg(true));const [fc]=await Promise.all([g.waitForEvent('filechooser'),g.click('[data-setrole="__gr"]')]);await Promise.all([g.waitForNavigation(),fc.setFiles('full.json')]);await g.waitForTimeout(800);
console.log('pick',await g.evaluate(()=>[GR_MODE,!!document.querySelector('#gr-pick')]));
await g.selectOption('#gr-pick',{index:3});await g.click('#gr-pick-ok');await g.waitForTimeout(400);console.log('gr',await g.evaluate(()=>D.gr&&[D.gr.zName,D.gr.gName]));
await g.screenshot({path:'grx_home.png'});
const [dl]=await Promise.all([g.waitForEvent('download'),g.evaluate(()=>document.querySelector('#gr-send').click())]);await dl.saveAs('rm.json');await g.waitForTimeout(300);
console.log('sent',await g.evaluate(()=>document.querySelector('#qr-body').innerText.slice(0,120)));
await g.evaluate(()=>{qrClose();document.querySelector('#gr-recv,#gr-recv2')&&0});
const rb=await g.$('#gr-recv,#gr-recv2');if(rb){await g.evaluate(()=>{qrClose();const b=document.querySelector('#gr-recv,#gr-recv2');b.click()});await g.waitForTimeout(300);console.log('recv modal',await g.evaluate(()=>document.querySelector('#qr-body').innerHTML.slice(0,200)));}
const [fc2]=await Promise.all([p.waitForEvent('filechooser'),p.evaluate(()=>document.querySelector('#file-import').click())]);await fc2.setFiles('rm.json');await p.waitForTimeout(600);
console.log('rm',await p.evaluate(()=>document.querySelector('#qr-title').textContent+' '+document.querySelector('#qr-body').innerText.slice(0,150)));
console.log('errs',er);await b.close()})()
