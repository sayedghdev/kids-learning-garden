const assert=require('assert'),fs=require('fs');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({channel:'chrome'});try{for(const legacy of [false,true]){
 const p=await b.newPage({viewport:{width:360,height:800},hasTouch:true});const errors=[];p.on('pageerror',e=>errors.push(e.message));
 if(legacy)await p.addInitScript(()=>{Path2D.prototype.roundRect=undefined;CanvasRenderingContext2D.prototype.resetTransform=undefined;window.WebAssembly=undefined;window.PointerEvent=undefined;NodeList.prototype.forEach=undefined;Array.prototype.includes=undefined});
 await p.context().setOffline(true);await p.goto(require('url').pathToFileURL(require('path').resolve('../distribution/v2.7.0/Kids-Garden-2.7.0.html')).href);
 assert.equal(await p.title(),'بستان الأطفال');assert(!await p.locator('body').innerText().then(s=>s.includes('يوسف')));
 await p.evaluate(()=>{sound=false});await p.click('button[onclick="openColoring()"]');
 assert.equal(await p.locator('canvas[data-toy]').count(),12);
 assert(await p.locator('canvas[data-toy]').evaluateAll(cs=>cs.every(c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(v=>v>0))));
 for(let n=0;n<12;n++){await p.locator('.tray button').nth(n).click();assert(await p.evaluate(()=>writing.target>500));await p.click('#writing-close')}
 await p.click('button[onclick="home()"]');await p.locator('.tile').first().click();await p.click('button[onclick="openWriting(5)"]');
 await p.screenshot({path:'work/rabbit-'+legacy+'.png',fullPage:true});await p.click('button[onclick="nextLetterColoring()"]');assert.equal(await p.evaluate(()=>i),1);assert((await p.locator('#writing-title').innerText()).includes('بَطَّة'));
 await p.screenshot({path:'work/duck-'+legacy+'.png',fullPage:true});
 await p.click('#writing-close');assert.equal(await p.evaluate(()=>mode),0);
 console.log(await p.evaluate(()=>{let count=0;for(const english of [false,true]){en=english;for(let n=0;n<(en?26:28);n++){i=n;openWriting(5);const w=writing;if(w.target<1000)throw Error('empty '+en+':'+n);const first=w.mask.indexOf(1),x=first%400,y=Math.floor(first/400);selectPaint(1);paintWriting([x,y],[x,y]);const painted=w.colored;selectPaint(3);paintWriting([x,y],[x,y]);if(w.colored!==painted||w.base.data[first*4+1]!==171)throw Error('recolor');paintWriting([0,0],[399,0]);if(w.colored!==painted)throw Error('background painted');const outside=[];for(let j=0;j<w.mask.length;j++)if(!w.mask[j])outside.push([j,w.base.data[j*4]]);for(let y=0;y<320;y+=10)paintWriting([0,y],[399,y]);if(w.colored!==w.target||w.done||writingTimer)throw Error('completion');if(outside.some(a=>w.base.data[a[0]*4]!==a[1]))throw Error('detail lost');closeWriting();count++}}return count+' letter pictures: nonempty, recoloring, clipping, details and completion OK'}));
 await p.evaluate(()=>{en=false;i=27;openWriting(5);nextLetterColoring()});assert.equal(await p.evaluate(()=>i),0);await p.click('#writing-reset');assert.equal(await p.evaluate(()=>writing.colored),0);
 assert.deepEqual(await p.evaluate(()=>[welcome(),praise()[0]]),['genericWelcome:0','genericPraise:0']);
 assert.deepEqual(errors,[]);await p.close();console.log('All shape thumbnails and letter picture controls OK; legacy='+legacy);
 } }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
