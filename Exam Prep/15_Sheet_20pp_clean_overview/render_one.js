const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch();const pg=await b.newPage();
 await pg.goto('file://'+process.cwd()+'/one.html',{waitUntil:'networkidle'});
 await pg.pdf({path:'out/one.pdf',preferCSSPageSize:true,printBackground:true});
 await b.close();
 const pdf=require('child_process');
})().catch(e=>{console.error(e);process.exit(1);});
