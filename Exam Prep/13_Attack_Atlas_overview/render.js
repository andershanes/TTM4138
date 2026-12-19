const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.goto('file://'+process.cwd()+'/atlas.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(200);
const ov=await p.evaluate(()=>[...document.querySelectorAll('.cols')].map((c,i)=>({i,over:c.scrollHeight-c.clientHeight})));
console.log('overflow',JSON.stringify(ov));
await p.pdf({path:'out/atlas.pdf',preferCSSPageSize:true,printBackground:true});
const els=await p.$$('.page');for(let i=0;i<els.length;i++)await els[i].screenshot({path:`out/a${i+1}.png`});
await b.close();})();
