const {chromium}=require('playwright');
(async()=>{let b=await chromium.launch({channel:'chrome',args:['--allow-file-access-from-files']});try{let p=await b.newPage({viewport:{width:375,height:800}});p.on('pageerror',e=>console.log(e.message));p.setDefaultTimeout(3500);await p.goto(require('url').pathToFileURL(process.cwd()+'/../distribution/v2.7.0/Kids-Garden-2.7.0.html').href);await p.context().setOffline(true);await p.click('.tile');
await p.waitForFunction(()=>current==='alif3:3'&&source);
console.log(await p.evaluate(async()=>{
 const lessonSource=source;
 for(let idx=0;idx<28;idx++){
  jump(idx);
  for(const j of [0,1,2]){
   document.querySelectorAll('.vkeys button')[j].click();
   const expected=idx===0?['alif3:'+j,['open','under','round'][j]+':0']:[...(idx===0?[]:['letters:'+idx]),['fa','ka','da'][j]+':'+idx,['open','under','round'][j]+':'+idx];
   if(JSON.stringify([current,...seq])!==JSON.stringify(expected))throw Error([current,...seq]);
   document.querySelector('[aria-label=Repeat]').click();
   if(JSON.stringify([current,...seq])!==JSON.stringify(expected))throw Error('repeat');
  }
 }
 if(lessonSource.onended!==null||bank.alif||bank.asad)throw Error('stale sound');
 start(1);jump(3);
 while(!source)await new Promise(r=>setTimeout(r,15));
 const old=source;
 const fruits=document.querySelectorAll('.fruit');
 fruits[0].click();
 if(current!=='core:5'||seq.length||old.onended!==null||count!==1)throw Error('first');
 fruits[0].click();fruits[1].click();fruits[2].click();
 if(current!=='core:7'||seq.join()!=='genericPraise:0'||!locked||count!==3)throw Error('third');
 jump(1);document.querySelector('.fruit').click();
 if(current!=='core:5'||seq.join()!=='genericPraise:0')throw Error('one');
 for(let e of [0,1])for(let m=0;m<4;m++){
 const n=[28-e*2,11,15,11][m];
 for(let j=0;j<n;j++)if(rules.advance(m,j,e)!==(j===n-1?(m===1?1:0):j+1))throw Error('advance')
 }
 start(0);return 'interrupt, rapid count, progression OK'
}));await p.locator('.tray button').nth(1).click();await p.locator('.vkeys button').nth(2).click();await p.screenshot({path:'ba.png'});console.log(await p.evaluate(()=>[current,last,moves.length]));await p.evaluate(()=>{start(2);jump(7)});await p.screenshot({path:'star.png',fullPage:true});let obj=p.locator('.spin canvas'),rect=await obj.boundingBox(),src=await obj.evaluate(c=>c.toDataURL());await p.mouse.move(rect.x+70,rect.y+60);await p.mouse.down();await p.mouse.move(rect.x+145,rect.y+90,{steps:5});if(src===await obj.evaluate(c=>c.toDataURL()))throw Error('drag');await p.mouse.up();await p.click('#right');await p.waitForFunction(()=>current==='genericPraise:0',{},{timeout:5000});console.log('drag and praise OK');console.log(await p.evaluate(async()=>{
for(let [k,[data,parts]] of Object.entries(bank)){let buf=await ctx.decodeAudioData(Uint8Array.fromBase64(data).buffer);for(let [start,dur] of parts){if(start<0||start+dur>buf.duration+.01)throw Error(k)}}
let keys=new Set();speak=(v=last)=>{last=v;for(let q of [v].flat()){let [k,j]=q.split(':');if(!bank[k]?.[1][+j])throw Error(q);keys.add(q)}};
for(let e of [false,true]){language(e);for(let m=0;m<4;m++){start(m);for(let j=0;j<[e?26:28,11,15,11][m];j++){jump(j);if(document.body.innerText.includes('undefined')||document.body.scrollWidth>375)throw Error([e,m,j]);if(!m&&!e)for(let n=0;n<3;n++){pronounce(n);if(!document.querySelector('.word')||terms[n][j][1]!=='َُِ'[n])throw Error('mark'+j)}if(m===1)document.querySelectorAll('.fruit').forEach(x=>x.click());else if(m===3)win();else $('right').click();if(!locked)throw Error('lock')}turn=2;next()}}return keys.size}))}finally{await b.close()}})()
