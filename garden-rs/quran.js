/*__QURAN_FONT_LICENSE__*/
/*
Quran learning module — sources checked 2026-12-24

Reciter: Mahmoud Khalil Al-Husary (ar.husary).
Audio and text API: https://api.alquran.cloud/v1/
Provider: Al Quran Cloud / Islamic Network.
Terms: https://alquran.cloud/terms-and-conditions
Credits: https://alquran.cloud/credits

The provider permits streaming, embedding and downloading recitations for personal and educational use. Recordings remain the copyright of their reciters. The files here are downloaded unchanged from the API-returned HTTPS CDN addresses and bundled for this educational game. No synthetic recitation, reconstruction, splicing or audio speed change is used. For any commercial use, check the provider's current terms and the reciter's rights. Saved copies of the terms and credits are in quran/.

Requested surahs: 1, 112, 113, 114, 108, 103; 28 verse records.
Each chapter includes the original API text and audio metadata response. chapters.json preserves the quran-uthmani text verbatim, including its source-provided basmala on the first verse. The displayed verse numbers follow the provider's numbering. The API-returned CDN URL and global verse identifier are retained for every recording.

Tanzil Quran Text
Copyright (C) 2007-2021 Tanzil Project
License: Creative Commons Attribution 3.0

This copy of the Quran text is carefully produced, highly
verified and continuously monitored by a group of specialists
in Tanzil Project.

TERMS OF USE:

- Permission is granted to copy and distribute verbatim copies
  of this text, but CHANGING IT IS NOT ALLOWED.

- This Quran text can be used in any website or application,
  provided that its source (Tanzil Project) is clearly indicated,
  and a link is made to tanzil.net to enable users to keep
  track of changes.

- This copyright notice shall be included in all verbatim copies
  of the text, and shall be reproduced appropriately in all files
  derived from or containing substantial portion of this text.

Please check updates at: http://tanzil.net/updates/

*/
// Quran text remains verbatim. Recordings are bundled unchanged, verse by verse.
const quranData=__QURAN_DATA__;
let qSurah=0,qVerse=0,qEpoch=0,qTimer=0,qActive=false,qPaused=false,qPauseStage='',qPauseDelay=0,qGapStarted=0,qRepeat=2,qGap=0,qCompleted=0,qWhole=false,qBasmalaPending=false;
const qAudio=new Audio(),qUrls={};
function qStatus(message){const el=$('q-status');if(el)el.textContent=message}
function qPauseLabel(){const button=$('q-pause');if(button){button.textContent=qPaused?'▶ استمرار':'⏸ إيقاف مؤقت';button.disabled=!qActive&&!qPaused}}
function stopQuran(){qEpoch++;clearTimeout(qTimer);qTimer=0;qActive=false;qPaused=false;qPauseStage='';qPauseDelay=0;qAudio.onended=null;qAudio.onerror=null;qAudio.pause();qPauseLabel();qStatus('متوقف — اضغط استماع للبدء')}
function openQuran(){closeWriting();stopSound();mode=6;last=[];renderQuran();window.scrollTo(0,0)}
function qEscape(text){return text.replace(/[&<>\"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'}[c]})}
function qVerseMarkup(text){return qEscape(text)}
function renderQuran(){
 const s=quranData[qSurah],a=s.ayahs[qVerse];
 $('screen').innerHTML='<section class="panel quran-panel"><h2>المصحف المعلّم</h2><p>اسمع الآية، وبعدين ردّد بعد القارئ</p><div class="row">'+quranData.map((s,n)=>'<button class="mini '+(n===qSurah?'on':'')+'" onclick="selectSurah('+n+')">'+s.name+'</button>').join('')+'</div><h3>سورة '+s.name+'</h3>'+(qSurah&&qVerse===0?' <div class="quran-basmala" lang="ar" dir="rtl">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>':'')+'<div class="quran-verse" lang="ar" dir="rtl">'+qVerseMarkup(a.text)+'</div><p class="quran-counter">الآية '+num(qVerse+1)+' من '+num(s.ayahs.length)+'</p><div class="q-action-row"><button onclick="qListen(false)" title="استماع إلى الآية الحالية">🔊 الآية</button><button onclick="qListen(true)" title="بدء السورة كاملة من أولها">▶ السورة كاملة</button><button id="q-pause" onclick="toggleQuranPause()" disabled>⏸ إيقاف مؤقت</button></div><p id="q-status" role="status" aria-live="polite">جاهز للاستماع</p><div class="q-nav-row"><button '+(qVerse===0?'disabled':'')+' onclick="selectVerse('+(qVerse-1)+')">الآية السابقة</button><button '+(qVerse===s.ayahs.length-1?'disabled':'')+' onclick="selectVerse('+(qVerse+1)+',true)">الآية التالية</button></div><div class="q-options q-setting-row"><label>تكرار الآية <select id="q-repeat" onchange="changeQuranOptions()">'+[1,2,3,5].map(n=>'<option value="'+n+'" '+(n===qRepeat?'selected':'')+'>'+num(n)+' مرات</option>').join('')+'</select></label><label>وقت الترديد <select id="q-gap" onchange="changeQuranOptions()">'+[0,3,5,8,12].map(n=>'<option value="'+n+'" '+(n===qGap?'selected':'')+'>'+(n?num(n)+' ثوانٍ':'مثل مدة الآية')+'</option>').join('')+'</select></label></div><div class="tray">'+s.ayahs.map((a,n)=>'<button aria-label="الآية '+num(n+1)+'" class="'+(n===qVerse?'on':'')+'" onclick="selectVerse('+n+')">'+num(n+1)+'</button>').join('')+'</div><small>التلاوة: الشيخ محمود خليل الحصري<br>هذا التدريب للاستماع والترديد، ولا يقيّم نطق الطفل.</small><details class="q-credits"><summary>المصدر وحقوق الاستخدام</summary><p>التسجيلات: الحصري — Al Quran Cloud / Islamic Network، للاستخدام الشخصي والتعليمي. النص العثماني محفوظ كما ورد من المصدر.</p><p><a href="https://alquran.cloud/terms-and-conditions" target="_blank" rel="noopener">شروط استخدام التلاوات</a> · <a href="https://alquran.cloud/credits" target="_blank" rel="noopener">المصادر</a> · <a href="https://github.com/aliftype/amiri" target="_blank" rel="noopener">خط أميري — OFL 1.1</a> · <a href="https://tanzil.net" target="_blank" rel="noopener">Tanzil Project</a></p><p dir="ltr">Tanzil Quran Text © 2007–2021 Tanzil Project. Creative Commons Attribution 3.0. Verbatim text; changes are not allowed. Source: tanzil.net. Full notice is included in the source archive.</p></details><button onclick="home()">البداية</button></section>';
}
function selectSurah(n){if(n<0||n>=quranData.length)return;stopSound();qSurah=n;qVerse=0;renderQuran()}
function selectVerse(n,autoPlay){if(n<0||n>=quranData[qSurah].ayahs.length)return;stopSound();qVerse=n;renderQuran();if(autoPlay)qListen(false)}
function changeQuranOptions(){stopSound();qRepeat=+$('q-repeat').value;qGap=+$('q-gap').value;qStatus('تم ضبط التكرار ووقت الترديد')}
function qListen(whole){
 stopSound();sound=true;$('audio').textContent='🔊';qWhole=whole;if(whole){qVerse=0;renderQuran()}qCompleted=0;qPaused=false;qPauseStage='';qBasmalaPending=qSurah!==0&&qVerse===0;qActive=true;const token=qEpoch;if(qBasmalaPending)playQuranBasmala(token);else playQuranVerse(token);qPauseLabel();
}
function playQuranBasmala(token){if(token!==qEpoch||!qActive||!qBasmalaPending)return;const row=quranData[0].ayahs[0],key='basmala';if(!qUrls[key])qUrls[key]=URL.createObjectURL(new Blob([Uint8Array.from(atob(row.audio),c=>c.charCodeAt(0))],{type:'audio/mpeg'}));qAudio.src=qUrls[key];qPauseStage='basmala';qAudio.onended=function(){if(token!==qEpoch||!qActive)return;qBasmalaPending=false;qPauseStage='';playQuranVerse(token)};qAudio.onerror=function(){if(token!==qEpoch)return;qActive=false;qStatus('تعذّر تشغيل البسملة. اضغط استماع للمحاولة مرة أخرى');qPauseLabel()};qStatus('استمع إلى البسملة');const result=qAudio.play();if(result&&result.catch)result.catch(function(){if(token!==qEpoch)return;qActive=false;qStatus('اضغط استماع مرة أخرى لتشغيل الصوت');qPauseLabel()})}
function qAdvance(){if(qVerse+1<quranData[qSurah].ayahs.length){qVerse++}else{qActive=false;qStatus(qWhole?'أحسنت، انتهى تدريب السورة':'أحسنت، انتهى تكرار الآية');qPauseLabel();return false}qCompleted=0;renderQuran();qPauseLabel();return true}
function qAfterPlay(token){if(token!==qEpoch||!qActive)return;qCompleted++;if(qCompleted>=qRepeat){qPauseStage='';if(qWhole&&qAdvance()){playQuranVerse(token)}else{qActive=false;qStatus(qWhole?'أحسنت، انتهى تدريب السورة':'أحسنت، انتهى تكرار الآية');qPauseLabel()}return}const seconds=qGap||Math.max(3,Math.ceil(qAudio.duration||3));qStatus('دورك تردّد الآية — '+num(seconds)+' ثوانٍ');qPauseLabel();qGapStarted=Date.now();qPauseStage='gap';qTimer=setTimeout(function(){qTimer=0;qPauseStage='';if(token!==qEpoch||!qActive||mode!==6)return;playQuranVerse(token)},seconds*1000)}
function toggleQuranPause(){if(qActive){qPaused=true;qActive=false;qEpoch++;if(qTimer){qPauseDelay=Math.max(0,qGapStarted+(qGap||Math.max(3,Math.ceil(qAudio.duration||3)))*1000-Date.now());clearTimeout(qTimer);qTimer=0;qPauseStage='gap'}else{if(qPauseStage!=='basmala')qPauseStage='audio';qAudio.pause()}qPauseLabel();qStatus('متوقف مؤقتًا — اضغط استمرار لإكمال التكرار');return}if(qPaused){qPaused=false;qActive=true;const token=++qEpoch;qPauseLabel();if(qPauseStage==='gap'){qGapStarted=Date.now();qTimer=setTimeout(function(){qTimer=0;qPauseStage='';if(token!==qEpoch||!qActive||mode!==6)return;playQuranVerse(token)},qPauseDelay)}else if(qPauseStage==='basmala'){qAudio.onended=function(){if(token!==qEpoch||!qActive)return;qBasmalaPending=false;qPauseStage='';playQuranVerse(token)};const result=qAudio.play();if(result&&result.catch)result.catch(function(){if(token===qEpoch){qActive=false;qPaused=true;qPauseLabel();qStatus('اضغط استمرار مرة أخرى لتشغيل الصوت')}})}else{attachQuranAudioEvents(token);const result=qAudio.play();if(result&&result.catch)result.catch(function(){if(token===qEpoch){qActive=false;qPaused=true;qPauseLabel();qStatus('اضغط استمرار مرة أخرى لتشغيل الصوت')}})}qStatus('استمرار — أكمل من حيث توقفت')}}
function attachQuranAudioEvents(token){qAudio.onended=function(){qAfterPlay(token)};qAudio.onerror=function(){if(token!==qEpoch)return;qActive=false;qStatus('تعذّر تشغيل التلاوة. اضغط استماع للمحاولة مرة أخرى');qPauseLabel()}}
function playQuranVerse(token){
 if(token!==qEpoch||!qActive||mode!==6)return;
 const row=quranData[qSurah].ayahs[qVerse],key=qSurah+':'+qVerse;
 if(!qUrls[key])qUrls[key]=URL.createObjectURL(new Blob([Uint8Array.from(atob(row.audio),c=>c.charCodeAt(0))],{type:'audio/mpeg'}));
 qAudio.src=qUrls[key];attachQuranAudioEvents(token);
 qStatus('استمع — المرة '+num(qCompleted+1)+' من '+num(qRepeat));
 const result=qAudio.play();if(result&&result.catch)result.catch(function(){if(token!==qEpoch)return;qActive=false;qStatus('اضغط استماع مرة أخرى لتشغيل الصوت');qPauseLabel()});
}
document.addEventListener('visibilitychange',function(){if(document.hidden)stopSound()});
