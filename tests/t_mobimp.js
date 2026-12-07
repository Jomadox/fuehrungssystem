const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();let bad=0;
for(const [w,h,mob] of [[1400,850,false],[390,844,true]]){const m=await (await b.newContext({viewport:{width:w,height:h},hasTouch:mob,isMobile:mob})).newPage();
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));await m.evaluate(()=>{setRole('bm');D=demoData();touch();render();roleDlg(true)});await m.waitForTimeout(500);
let fc=false;m.on('filechooser',()=>{fc=true});
await m.click('[data-setrole]:nth-child(2)');await m.waitForTimeout(600);
console.log(w,'Rolle',await m.evaluate(()=>ROLE),'Importanfrage',fc);if(fc!==mob)bad=1;}
await b.close();if(bad){console.error('Error: Importanfrage falsch');process.exitCode=1}})();
