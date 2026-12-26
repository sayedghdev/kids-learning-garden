const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
 const p=await browser.newPage({viewport:{width:360,height:800},isMobile:true,hasTouch:true});
 p.on('pageerror',console.error);
 await p.context().setOffline(true);
 await p.goto(require('url').pathToFileURL(process.cwd()+'/../distribution/v2.7.3/Yusef-Garden-2.7.3.html').href);
 p.setDefaultTimeout(4000);
 await p.click('#realMode');
 await p.reload();
 await p.waitForSelector('#realMode[aria-pressed=true]');
 await p.click('.tile');
 for(let j=0;j<3;j++){
 await p.locator('.vkeys button').nth(j).click();
 await p.waitForFunction(n=>current==='alif3:'+n&&source,j);
 await p.waitForFunction(n=>current===['open','under','round'][n]+':0'&&source,j,{timeout:5500});
 }
 console.log(await p.evaluate(async()=>{
 const all=await Promise.all(media.map(async src=>{let a=new Image();a.src=src;await a.decode();return a.width}));
 if(all.length!==250||all.some(w=>w!==208))throw Error('images');
 start(1);jump(4);document.querySelector('.fruit').click();
 const src=document.querySelector('.fruit img').src;
 document.querySelector('#toyMode').click();
 if(count!==1||!document.querySelector('.fruit').disabled||document.querySelector('.fruit img').src===src)throw Error('toggle');
 start(0);pronounce(0);
 return 'offline playback, images, persistence and toggle OK'
 }));
 await p.click('#realMode');await p.waitForFunction(()=>document.querySelector('.sample img').naturalWidth);
 await p.screenshot({path:'work/mobile.png'});
 }finally{await browser.close()}
})();
