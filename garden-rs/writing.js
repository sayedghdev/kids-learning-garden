// Canvas pixels use fixed logical coordinates, independent of screen density.
let writing=null,writingTimer=0;
let completionPercent=70,paintColor=0;
try{const saved=Number(localStorage.getItem('gardenCompletion'));if(saved>=1&&saved<=100&&saved===Math.floor(saved))completionPercent=saved}catch(e){}
const paintColors=[['أزرق',75,174,225],['أحمر',231,70,66],['أصفر',250,202,48],['أخضر',49,171,111],['برتقالي',244,143,48],['بنفسجي',151,96,201],['وردي',238,115,173],['بني',144,91,59],['أسود',48,57,68]];
const coloringShapes=[0,1,2,6,7,8,9,10,11,12,13,14];
function completionSettings(){return '<div class="completion-settings"><label for="completion-input">نسبة الإكمال المطلوبة للانتقال</label><div><input id="completion-input" type="text" inputmode="numeric" maxlength="3" aria-describedby="completion-message" value="'+completionPercent+'"> ٪ <button id="completion-save" onclick="saveCompletion()">حفظ النسبة</button></div><small id="completion-message" role="status">اكتب رقمًا من ١ إلى ١٠٠ — يُطبَّق على كل تدريبات الكتابة</small></div>'}
function saveCompletion(){
 const input=$('completion-input'),normalized=input.value.trim().replace(/[٠-٩]/g,c=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))).replace(/[۰-۹]/g,c=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c))),value=Number(normalized);
 if(!/^\d{1,3}$/.test(normalized)||value<1||value>100){input.setAttribute('aria-invalid','true');$('completion-message').textContent='اكتب عددًا صحيحًا من ١ إلى ١٠٠';return}
 completionPercent=value;input.value=String(value);input.removeAttribute('aria-invalid');let saved=true;try{localStorage.setItem('gardenCompletion',String(value))}catch(e){saved=false}
 $('completion-message').textContent='تم ضبط النسبة على '+num(value)+'٪'+(saved?'':' لهذه الجلسة');
 if(writing&&writing.kind<4&&!writing.done){writing.threshold=value;updateWritingProgress()}
}
function palette(){return '<div class="paint-palette" role="group" aria-label="اختار لون">'+paintColors.map((c,n)=>'<button class="paint-swatch" aria-label="'+c[0]+'" aria-pressed="'+(n===paintColor)+'" style="background:rgb('+c.slice(1).join(',')+')" onclick="selectPaint('+n+')">'+(n===paintColor?'✓':'')+'</button>').join('')+'</div><p id="paint-name">اللون: '+paintColors[paintColor][0]+'</p>'}
function selectPaint(n){paintColor=n;document.querySelectorAll('.paint-swatch').forEach((b,j)=>{b.setAttribute('aria-pressed',String(j===n));b.textContent=j===n?'✓':''});if($('paint-name'))$('paint-name').textContent='اللون: '+paintColors[n][0]}
function coloringName(k){return k<3?['دائرة','مربّع','مثلّث'][k]:toys[k]}
function openColoring(){closeWriting();stopSound();mode=5;last=[];$('screen').innerHTML='<div class="panel"><h2>يلا نلوّن!</h2><p>اختار شكل، وبعدها اختار الألوان ولوّن براحتك</p><div class="tray">'+coloringShapes.map(k=>'<button aria-label="تلوين '+coloringName(k)+'" onclick="openWriting(4,'+k+')">'+toy(k)+'</button>').join('')+'</div><button onclick="home()">البداية</button></div>';mountToys()}
function nextColoring(){const n=coloringShapes.indexOf(writing.exercise);openWriting(4,coloringShapes[(n+1)%coloringShapes.length])}

function nextLetterColoring(){closeWriting();i=rules.advance(0,i,+en);turn=0;play();openWriting(5)}

const penPaths=[[[200,50],[200,270]],[[330,160],[70,160]],[[300,55],[300,255],[80,255]],[[90,265],[90,65],[310,65]],[[320,50],[320,150],[200,150],[200,260],[70,260]],[[300,60],[300,260],[100,260],[100,60],[260,60]]];
const penHints=['انزل من فوق لتحت','امشي من اليمين للشمال','انزل لتحت، وبعدين شمال','اطلع لفوق، وبعدين يمين','انزل، شمال، انزل، شمال','انزل، شمال، اطلع، يمين'];
// Visual practice partners, not phonetic equivalents. Every letter has a partner.
const similarArabic='ل ت ث ب ح خ ج ذ د ز ر ش س ض ص ظ ط غ ع ق ف ل ك ه ب م ر ب'.split(' ');
const similarEnglish='H R G O F E C A J I R E N M Q R O P G Z V U M K V N'.split(' ');
function similarIndex(index){return en?'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.indexOf(similarEnglish[index]):ar.indexOf(similarArabic[index])}
function circlePoints(){const points=[];for(let n=0;n<=48;n++){const a=-Math.PI/2+n*Math.PI/24;points.push([200+100*Math.cos(a),160+100*Math.sin(a)])}return points}
penPaths.push([[200,270],[200,50]],[[70,160],[330,160]],[[80,60],[320,260]],[[70,240],[135,80],[200,240],[265,80],[330,240]],circlePoints(),[[100,60],[300,60],[300,260],[100,260],[100,60]],[[200,55],[320,260],[80,260],[200,55]],[[65,90],[335,90],[335,230],[65,230],[65,90]]);
penHints.push('اطلع من تحت لفوق','امشي من الشمال لليمين','امشي على الخط المائل','اطلع وانزل على الخط المتعرّج','لفّ على حدود الدائرة','امشي على أضلاع المربّع','امشي على أضلاع المثلّث','امشي على أضلاع المستطيل');
const penNames=['لتحت','للشمال','تحت وشمال','فوق ويمين','السلم','لفات متتابعة','لفوق','لليمين','خط مائل','خط متعرّج','دائرة','مربّع','مثلّث','مستطيل'];
function openGeneralTraining(){
 closeWriting();stopSound();mode=4;last=[];
 $('screen').innerHTML='<div class="panel"><h2>تدريب القلم: حركات وأشكال</h2><p>اختار تدريب، وامشي جوّه حدوده من النقطة الخضرا</p><h3>حركات القلم</h3><div class="row">'+penNames.map((name,n)=>n<10?'<button onclick="openWriting(1,'+n+')">'+name+'</button>':'').join('')+'</div><h3>الأشكال</h3><div class="row">'+penNames.map((name,n)=>n>=10?'<button onclick="openWriting(1,'+n+')">'+name+'</button>':'').join('')+'</div><div id="feedback" role="status"></div><button onclick="home()">البداية</button></div>';
}
function closeWriting(){
 clearTimeout(writingTimer);writingTimer=0;writing=null;
 const old=document.getElementById('writing');if(old)old.parentNode.removeChild(old);
 document.body.style.overflow='';
}
function openWriting(kind,exercise,stage){
 stage=stage||0;
 closeWriting();stopSound();
 const previous=document.activeElement;
 const letterIndex=stage?similarIndex(i):i,letters=en?'ABCDEFGHIJKLMNOPQRSTUVWXYZ':ar;
 const heading=kind===5?'لوّن '+(en?ew:aw)[i]:kind>=4?'لوّن '+coloringName(exercise||0):kind===1?'تدريب: '+penNames[exercise||0]:kind===2?'اكتب الرقم '+num(i):kind===3?'ارسم '+toys[i]:'لوّن حرف '+letters[letterIndex];
 const instruction=kind>=4?'اختار لونًا، ولوّن جوّه الشكل. تقدر تغيّر الألوان وتكمّل براحتك':kind===1?penHints[exercise||0]+' — ابدأ من الدائرة الخضراء':kind===2?'لوّن جوّه حدود الرقم بإصبعك أو بقلم التاتش':kind===3?'امشي بالقلم جوّه المسار المفرّغ حول الشكل':'لوّن جوّه حدود الحرف بإصبعك أو بقلم التاتش';
 const comparison=kind?'':('<p class="letter-pair">حرف الدرس <b>'+letters[i]+'</b> — حرف شبهه <b>'+letters[similarIndex(i)]+'</b><br>'+ (stage?'٢ من ٢: نجرّب الحرف اللي شبهه':'١ من ٢: نبدأ بحرف الدرس')+'</p>');
 const shade=document.createElement('div');shade.id='writing';shade.className='writing-shade';shade.setAttribute('role','dialog');shade.setAttribute('aria-modal','true');shade.setAttribute('aria-labelledby','writing-title');
 shade.innerHTML='<section class="writing-box"><h2 id="writing-title" tabindex="-1">'+heading+'</h2>'+comparison+'<p>'+instruction+'</p><div class="writing-board"><canvas id="writing-canvas" width="400" height="320" aria-label="لوحة التلوين"></canvas></div>'+palette()+'<progress id="writing-progress" value="0" max="100" aria-label="نسبة التلوين"></progress><div id="writing-status" class="writing-status" role="status" aria-live="polite">'+(kind>=4?'لوّن وغيّر الألوان براحتك':'لوّن '+num(completionPercent)+'٪ علشان نكمّل')+'</div>'+(kind>=4?'':completionSettings())+'<div class="writing-tools">'+(kind===5?'<button onclick="nextLetterColoring()">الصورة التالية</button>':kind===4?'<button onclick="nextColoring()">الشكل التالي</button>':'')+'<button id="writing-reset">امسح وجرّب تاني</button><button id="writing-close">'+(mode===5?'رجوع للأشكال':mode===4?'رجوع للتدريبات':'رجوع للدرس')+'</button></div></section>';
 document.body.appendChild(shade);document.body.style.overflow='hidden';
 const canvas=$('writing-canvas'),g=canvas.getContext('2d'),mask=document.createElement('canvas');mask.width=400;mask.height=320;
 const m=mask.getContext('2d');m.fillStyle='#fff';m.strokeStyle='#fff';m.lineCap='round';m.lineJoin='round';
 if(kind===5){drawLetterArt(m,(en?baseEnglish:baseArabic)[i])}
 else if(kind===1){const pts=penPaths[exercise||0];m.lineWidth=36;m.beginPath();pts.forEach((p,j)=>j?m.lineTo(p[0],p[1]):m.moveTo(p[0],p[1]));m.stroke()}
 else if(kind===4){m.save();m.translate(200,160);m.scale(1.25,1.25);m.fill(outline(exercise||0));m.restore()}
 else if(kind===3){m.save();m.translate(200,160);m.scale(1.2,1.2);m.lineWidth=26;m.stroke(outline(i));m.restore()}
 else {
  const raw=document.createElement('canvas');raw.width=400;raw.height=400;const r=raw.getContext('2d');r.font='bold 260px Arial';r.textAlign='center';r.textBaseline='middle';r.fillText(kind===2?num(i):letters[letterIndex],200,200);
  const pixels=r.getImageData(0,0,400,400).data;let left=400,top=400,right=0,bottom=0;
  for(let y=0;y<400;y++)for(let x=0;x<400;x++)if(pixels[(y*400+x)*4+3]>32){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y)}
  const w=right-left+1,h=bottom-top+1,scale=Math.min(280/w,240/h);m.drawImage(raw,left,top,w,h,(400-w*scale)/2,(320-h*scale)/2,w*scale,h*scale);
 }
 const alpha=m.getImageData(0,0,400,320).data,maskBits=new Uint8Array(128000),painted=new Uint8Array(128000),base=g.createImageData(400,320);let target=0;
 for(let p=0;p<128000;p++)if(alpha[p*4+3]>100&&(kind!==5||alpha[p*4]>180)){maskBits[p]=1;target++}
 for(let p=0;p<128000;p++){const o=p*4;let edge=false;if(maskBits[p]){const x=p%400,y=Math.floor(p/400);for(let d=-2;d<=2;d++)if(x+d<0||x+d>=400||y+d<0||y+d>=320||!maskBits[p+d]||!maskBits[p+d*400])edge=true}
 base.data[o]=edge?41:255;base.data[o+1]=edge?105:255;base.data[o+2]=edge?122:255;base.data[o+3]=255;if(kind===5&&alpha[o+3]>100&&alpha[o]<181){base.data[o]=41;base.data[o+1]=105;base.data[o+2]=122}}
 writing={threshold:completionPercent,celebrated:false,stage:stage,letterIndex:letterIndex,kind:kind,exercise:exercise||0,canvas:canvas,g:g,base:base,mask:maskBits,painted:painted,target:target,colored:0,done:false,down:false,last:null,pointer:null};
 g.putImageData(base,0,0);
 if(kind===1){const p=penPaths[exercise||0][0];g.fillStyle='#238b55';g.beginPath();g.arc(p[0],p[1],7,0,Math.PI*2);g.fill()}
 function point(e){const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*400/r.width,(e.clientY-r.top)*320/r.height]}
 function begin(e){if(!writing||writing.done||writing.down)return;if(e.button!==undefined&&e.button!==0)return;e.preventDefault();writing.down=true;writing.last=point(e);paintWriting(writing.last,writing.last)}
 function move(e){if(!writing||!writing.down)return;e.preventDefault();const p=point(e);paintWriting(writing.last,p);if(writing)writing.last=p}
 function end(){if(writing){writing.down=false;writing.last=null;writing.pointer=null}}
 if(window.PointerEvent){canvas.onpointerdown=function(e){if(writing&&writing.down)return;begin(e);if(writing&&writing.down){writing.pointer=e.pointerId;canvas.setPointerCapture(e.pointerId)}};canvas.onpointermove=function(e){if(writing&&writing.pointer===e.pointerId)move(e)};canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=function(e){if(writing&&writing.pointer===e.pointerId)end()}}
 else {canvas.addEventListener('touchstart',function(e){if(e.touches.length===1){e.preventDefault();begin({clientX:e.touches[0].clientX,clientY:e.touches[0].clientY,preventDefault:function(){}})}},{passive:false});canvas.addEventListener('touchmove',function(e){e.preventDefault();if(e.touches.length===1)move({clientX:e.touches[0].clientX,clientY:e.touches[0].clientY,preventDefault:function(){}})},{passive:false});canvas.ontouchend=canvas.ontouchcancel=end;canvas.onmousedown=begin;canvas.onmousemove=move;canvas.onmouseup=canvas.onmouseleave=end}
 $('writing-reset').onclick=function(){openWriting(kind,exercise,stage)};
 $('writing-close').onclick=function(){closeWriting();if(previous&&document.body.contains(previous))previous.focus()};
 shade.onkeydown=function(e){if(e.key==='Escape')$('writing-close').click();if(e.key==='Tab'){const controls=Array.from(shade.querySelectorAll('button:not([disabled]),input:not([disabled])')),first=controls[0],last=controls[controls.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}};
 $('writing-title').focus();
}
function paintWriting(from,to){
 const w=writing;if(!w||w.done)return;
 // Interpolate sparse touch events, but count each target pixel only once.
 const dx=to[0]-from[0],dy=to[1]-from[1],steps=Math.max(1,Math.ceil(Math.sqrt(dx*dx+dy*dy)/5));
 for(let s=0;s<=steps;s++){const cx=from[0]+dx*s/steps,cy=from[1]+dy*s/steps;
 for(let y=Math.max(0,Math.floor(cy-15));y<=Math.min(319,Math.ceil(cy+15));y++)for(let x=Math.max(0,Math.floor(cx-15));x<=Math.min(399,Math.ceil(cx+15));x++){
 const p=y*400+x;if((x-cx)*(x-cx)+(y-cy)*(y-cy)<=225&&w.mask[p]){if(!w.painted[p]){w.painted[p]=1;w.colored++}const o=p*4,c=paintColors[paintColor];w.base.data[o]=c[1];w.base.data[o+1]=c[2];w.base.data[o+2]=c[3]}
 }}
 w.g.putImageData(w.base,0,0);updateWritingProgress();
}
function updateWritingProgress(){
 const w=writing;if(!w||w.done)return;const pct=Math.floor(w.colored*100/w.target);$('writing-progress').value=pct;
 $('writing-status').textContent='لوّنت '+num(pct)+'٪'+(w.kind>=4?'':' — المطلوب '+num(w.threshold)+'٪');
 if(w.kind>=4){if(!w.celebrated&&rules.writing_complete(w.colored,w.target)){w.celebrated=true;speak(praise())}return}
 if(rules.writing_complete_at(w.colored,w.target,w.threshold)){
 w.done=true;w.down=false;$('completion-input').disabled=true;$('completion-save').disabled=true;$('writing-status').textContent='🌟 برافو عليك، شاطر!';speak(praise());
 writingTimer=setTimeout(function(){if(writing!==w)return;if(w.kind===2||w.kind===3){const lessonMode=w.kind===2?1:2;closeWriting();i=i+1<rules.size(lessonMode,+en)?i+1:0;turn=0;play();openWriting(w.kind)}else if(w.kind===1){if(w.exercise===penPaths.length-1){closeWriting();$('feedback').textContent='🌟 خلّصت التدريب، برافو!'}else openWriting(1,w.exercise+1)}else if(w.stage===0){openWriting(0,0,1)}else{closeWriting();i=rules.advance(0,i,+en);turn=0;play();openWriting(0)}},2400);
 }
}
