const {chromium}=require('./pw');(async()=>{const b=await chromium.launch();const m=await (await b.newContext()).newPage();const errs=[];m.on('pageerror',e=>errs.push(e.message));
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));
console.log(await m.evaluate(()=>{setRole('bm');const d=demoData();d.meta.systemTypen=['Führung','Fz','VBR','LMg','Breacher','SMW','Funk','Mun','Betr.Stoff'];delete d.meta.sysMi;D=migrate(d);render();return D.meta.systemTypen.join(',')+' | '+document.querySelectorAll('table.mx').length}));
console.log(errs);await b.close()})();
