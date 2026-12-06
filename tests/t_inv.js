const {chromium}=require('./pw');
(async()=>{const b=await chromium.launch();const m=await (await b.newContext()).newPage();
await m.goto('file://'+require('path').resolve(__dirname,'../dist/Fuehrungssystem.html'));
console.log(await m.evaluate(()=>{D=demoData();const ids=new Set(['kp',...D.zuege.map(z=>z.id),...D.zuege.flatMap(z=>z.gruppen.map(g=>g.id))]);
return JSON.stringify({extern:D.meta.extern,termNoUnit:D.termine.filter(t=>!ids.has(t.element)).map(t=>t.element+':'+t.taetigkeit),termNoTime:D.termine.filter(t=>!t.datum||!t.von).length,
lage:D.lage.map(l=>[l.partei,l.nr,l.bezeichnung,normSig(l.sig).fn,l.rahmen?'R':'',l.aktiv===false?'inaktiv':'',l.x==null?'nopos':''].join(' ')),linien:D.linien.map(l=>l.typ+(l.rahmen?' R':'')),lageKeys:Object.keys(D.lage[0]),pendKeys:Object.keys(D.pend[0]||{}),termKeys:Object.keys(D.termine[0]),metaKeys:Object.keys(D.meta),topKeys:Object.keys(D)})}));
await b.close();})();
