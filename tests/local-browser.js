const {chromium}=require('playwright');
const {serve}=require('./static-server');
const path=require('node:path');

async function launch(){
  const executablePath=process.env.CHROMIUM_PATH;
  if(executablePath)return chromium.launch({executablePath});
  try{return await chromium.launch();}
  catch(error){
    if(process.platform!=='linux'||process.arch!=='x64'||!error.message.includes("Executable doesn't exist"))throw error;
    const {default:portable}=await import('@sparticuz/chromium');
    console.log('Using npm Chromium fallback');
    return chromium.launch({executablePath:await portable.executablePath()});
  }
}

async function run(test){
  const server=await serve();
  let browser;
  const timer=setTimeout(()=>{console.error('Suite exceeded 180 s');process.exit(1);},180000);
  try{
    browser=await launch();
    console.log('Chromium',browser.version(),server.origin);
    const errors=[];
    async function newPage(options){
      const page=await browser.newPage({...options,serviceWorkers:'block'});
      page.setDefaultTimeout(8000);
      page.on('pageerror',e=>errors.push(page.url()+' '+e.message));
      page.on('response',r=>{
        if(r.status()>=400&&['document','script','stylesheet','font'].includes(r.request().resourceType()))
          errors.push(r.status()+' '+r.url());
      });
      await page.route('**/*',route=>route.request().url().startsWith(server.origin)?route.continue():route.abort());
      return page;
    }
    await test(newPage,server.origin);
    if(errors.length)throw Error(errors.join('\n'));
    console.log('PASS',path.basename(process.argv[1]));
  }catch(e){
    for(const ctx of browser?.contexts()||[])for(const p of ctx.pages()){
      const file=path.join(__dirname,'..','test-results',path.basename(process.argv[1])+'-'+p.viewportSize().width+'.png');
      await p.screenshot({path:file,timeout:3000}).then(()=>console.error(file)).catch(()=>{});
    }
    throw e;
  }finally{
    await browser?.close();
    await server.close();
    clearTimeout(timer);
  }
}
module.exports={run};
