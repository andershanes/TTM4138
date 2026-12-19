const {chromium}=require('playwright');
(async()=>{
  const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:900,height:1200}});
  await pg.goto('file://'+process.cwd()+'/out/compendium.html'); await pg.evaluate(()=>document.fonts.ready); await pg.waitForTimeout(300);
  const rep=await pg.evaluate(()=>[...document.querySelectorAll('.page')].map((p,i)=>{
    const c=[...p.querySelectorAll('.cols')].map(c=>({w:c.scrollWidth-c.clientWidth,h:c.scrollHeight-c.clientHeight,
      // how much empty space in last column: measure bottom of last child relative
    }));
    return {i:i+1,page:p.scrollHeight-p.clientHeight,cols:c};
  }));
  for(const r of rep) console.log(r.i, 'pageOver',r.page, JSON.stringify(r.cols));
  // fill estimate: for each cols element find max bottom of elements in the last column
  const fill=await pg.evaluate(()=>[...document.querySelectorAll('.page')].map((p,i)=>{
    return [...p.querySelectorAll('.cols')].map(c=>{const cr=c.getBoundingClientRect(); let maxR=0,lastBottom=0;
      const kids=[...c.querySelectorAll(':scope > *')];
      kids.forEach(k=>{for(const r of k.getClientRects()){ if(r.right>maxR-1){ if(r.right>maxR+5){lastBottom=0;} maxR=Math.max(maxR,r.right); lastBottom=Math.max(lastBottom,r.bottom);} }});
      return Math.round(100*(lastBottom-cr.top)/cr.height)+'% of last col, colsRight='+Math.round(maxR-cr.left)+'/'+Math.round(cr.width);});
  }));
  fill.forEach((f,i)=>console.log('fill',i+1,f.join(' | ')));
  await pg.pdf({path:'out/compendium.pdf',format:'A4',printBackground:true,margin:{top:0,bottom:0,left:0,right:0}});
  const only=process.argv[2]?process.argv[2].split(',').map(Number):null;
  const els=await pg.$$('.page');
  for(let i=0;i<els.length;i++){ if(only && !only.includes(i+1)) continue; await els[i].screenshot({path:`out/p${String(i+1).padStart(2,'0')}.png`}); }
  await b.close();
})();
