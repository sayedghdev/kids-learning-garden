const assert=require('assert');
const crypto=require('crypto');
const fs=require('fs');
const {chromium}=require('playwright');
const kidsPraiseHash='eca825640731d71ba2063bad196a8b90f5ddba7ae4fb0a5df3d5c3159d6d2fbf';

(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  for(const variant of ['Kids','Yusef']){
   const personal=variant==='Yusef';
   const key=personal?'extra:0':'kidsPraise:0';
   const phrase=personal?'برافو عليك يا يوسف!':'برافو عليك شاطر!';
   const page=await browser.newPage({viewport:{width:360,height:800}});
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.context().setOffline(true);
   await page.goto(require('url').pathToFileURL(require('path').resolve('../distribution/v2.9.0/'+variant+'-Garden-2.9.0.html')).href);
   assert.equal(await page.title(),personal?'Dr Kids Yussif':'Dr Kids');
   const info=await page.evaluate(()=>({
    original:bank.extra[0],
    kids:bank.kidsPraise&&bank.kidsPraise[0],
    slice:bank[praise()[0].split(':')[0]][1][0],
    keys:Object.keys(bank),praise:praise(),welcome:welcome()
   }));
   assert.equal(crypto.createHash('sha256').update(Buffer.from(info.original,'base64')).digest('hex'),'7ebc3580937e53d736357c9829c5190f56c7fdcc55e5a99a76b5aa42b53b5dbe');
   assert.deepEqual(info.slice,[0,personal?1.67:2.08]);
   assert.deepEqual(info.praise,[key]);
   assert.deepEqual(info.welcome,personal?'act:0':[]);
   if(!personal){
    assert.equal(crypto.createHash('sha256').update(Buffer.from(info.kids,'base64')).digest('hex'),kidsPraiseHash);
    assert(!(await page.locator('body').innerText()).includes('يوسف'));
   }
   for(const id of ['genericPraise','genericWelcome','personalizedPraise'])assert(!info.keys.includes(id));
   await page.locator('.tile').first().click();
   await page.evaluate(()=>{window.playedSlices=[];const real=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(){playedSlices.push(Array.from(arguments));return real.apply(this,arguments)}});
   await page.evaluate(()=>win());
   await page.waitForFunction(k=>source&&current===k,key);
   assert.deepEqual(await page.evaluate(()=>playedSlices[playedSlices.length-1]),[0,0,personal?1.67:2.08]);
   assert.equal(await page.locator('#feedback').innerText(),'🌟 '+phrase);
   await page.click('button[onclick="openWriting(0)"]');
   await page.evaluate(()=>{writing.colored=writing.target;updateWritingProgress()});
   await page.waitForFunction(k=>source&&current===k,key);
   assert.equal(await page.locator('#writing-status').innerText(),'🌟 '+phrase);
   await page.click('#writing-close');
   await page.click('button[onclick="openWriting(5)"]');
   await page.evaluate(()=>{writing.colored=writing.target;updateWritingProgress()});
   await page.waitForFunction(k=>source&&current===k,key);
   await page.click('#writing-close');
   await page.evaluate(()=>home());
   assert.equal(await page.evaluate(()=>current),'');
   assert.deepEqual(errors,[]);
   await page.close();
   console.log(variant+': correct phrase, exact source audio, playback routing and no page errors');
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
