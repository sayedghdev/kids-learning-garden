const assert=require('assert');
const {chromium}=require('playwright');
const url=require('url').pathToFileURL(require('path').resolve('../distribution/v2.7.1/Yusef-Garden-2.7.1.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
 for(const legacy of [false,true]){
 const p=await b.newPage({viewport:{width:360,height:740},hasTouch:true,isMobile:true});const errors=[];p.on('pageerror',e=>errors.push(e.message));
 if(legacy)await p.addInitScript(()=>{window.WebAssembly=undefined;window.PointerEvent=undefined;NodeList.prototype.forEach=undefined;Array.prototype.includes=undefined});
 await p.context().setOffline(true);await p.goto(url);await p.click('.tile');await p.click('button[onclick="openWriting(0)"]');
 assert.equal(await p.evaluate(()=>writing.target>500),true);
 await p.evaluate(()=>{paintWriting([0,0],[399,0]);if(writing.colored)throw Error('outside counted');paintWriting([200,150],[200,150]);const n=writing.colored;paintWriting([200,150],[200,150]);if(n!==writing.colored)throw Error('repeat counted')});
 await p.click('#writing-reset');assert.equal(await p.evaluate(()=>writing.colored),0);
 // Actual browser pointer/touch input, including touch-only fallback.
 const rect=await p.locator('#writing-canvas').boundingBox();
 if(legacy){const cdp=await p.context().newCDPSession(p);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:rect.x+rect.width/2,y:rect.y+rect.height*.25}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:rect.x+rect.width/2,y:rect.y+rect.height*.75}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
 else {await p.mouse.move(rect.x+rect.width/2,rect.y+rect.height*.25);await p.mouse.down();await p.mouse.move(rect.x+rect.width/2,rect.y+rect.height*.75,{steps:20});await p.mouse.up();}
 assert(await p.evaluate(()=>writing.colored>0));
 await p.evaluate(()=>{openWriting(0);for(let y=0;y<320;y+=12)paintWriting([0,y],[399,y]);if(!writing.done)throw Error('not complete')});
 await p.waitForFunction(()=>i===0&&writing&&writing.stage===1&&!writing.done);assert.equal(await p.evaluate(()=>writing.letterIndex),22);await p.evaluate(()=>{for(let y=0;y<320;y+=12)paintWriting([0,y],[399,y])});await p.waitForFunction(()=>i===1&&writing&&writing.stage===0&&!writing.done);assert.equal(await p.evaluate(()=>writing.colored),0);
 await p.evaluate(()=>{for(let y=0;y<320;y+=12)paintWriting([0,y],[399,y]);home()});await p.waitForTimeout(2600);assert.equal(await p.evaluate(()=>mode),-1);assert.equal(await p.locator('#writing').count(),0);
 console.log(await p.evaluate(()=>{
 sound=false;
 for(const enValue of [false,true]){language(enValue);start(0);for(let n=0;n<(enValue?26:28);n++){jump(n);openWriting(0);if(writing.target<500)throw Error('blank letter '+n);for(let y=0;y<320;y+=12)paintWriting([0,y],[399,y]);if(!writing.done)throw Error('letter cannot complete '+n);openWriting(0,0,1);if(writing.letterIndex<0||writing.letterIndex===n||writing.target<500)throw Error('invalid partner '+n);for(let y=0;y<320;y+=12)paintWriting([0,y],[399,y]);if(!writing.done)throw Error('partner cannot complete '+n);closeWriting()}}
 for(let j=0;j<penPaths.length;j++){openWriting(1,j);const pts=penPaths[j];for(let k=1;k<pts.length;k++)paintWriting(pts[k-1],pts[k]);if(!writing.done)throw Error('path '+j);closeWriting()}
 if(rules.writing_complete(69,100)!==0||rules.writing_complete(70,100)!==1||rules.writing_complete(0,0)!==0)throw Error('threshold');
 if(rules!==fallbackRules){for(let a=0;a<=100;a++)if(rules.writing_complete(a,100)!==fallbackRules.writing_complete(a,100))throw Error('rule mismatch');for(let e=0;e<2;e++)for(let m=0;m<4;m++)for(let j=0;j<rules.size(m,e);j++)if(rules.advance(m,j,e)!==fallbackRules.advance(m,j,e))throw Error('advance parity')}
 language(false);start(0);jump(2);openWriting(0);return '54 letters, 14 paths, 70% boundary, cancel and auto-next OK';
 }));
 await p.screenshot({path:legacy?'work/writing-legacy.png':'work/writing.png',fullPage:true});
 assert.equal(await p.evaluate(()=>document.body.scrollWidth>360),false);
 await p.evaluate(()=>home());await p.click('.menu button[onclick="openGeneralTraining()"]');assert.equal(await p.locator('button[onclick^="openWriting(1,"]').count(),14);await p.click('button[onclick="openWriting(1,10)"]');assert.equal(await p.evaluate(()=>writing.exercise),10);await p.click('#writing-close');assert.equal(await p.evaluate(()=>mode),4);await p.screenshot({path:'work/general-training.png',fullPage:true});await p.click('button[onclick="openWriting(1,13)"]');await p.evaluate(()=>{const pts=penPaths[13];for(let k=1;k<pts.length;k++)paintWriting(pts[k-1],pts[k])});await p.waitForFunction(()=>!writing);assert.equal(await p.evaluate(()=>mode),4);assert.deepEqual(errors,[]);console.log(legacy?'No-WASM + touch-only fallback OK':'WASM + pointer input OK');await p.close();
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
