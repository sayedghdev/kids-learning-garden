from pathlib import Path
import urllib.request,json,time
root=Path('quran');root.mkdir(exist_ok=True)
def get(url):
 for attempt in range(3):
  try:
   with urllib.request.urlopen(url,timeout=40) as r:return r.read()
  except Exception:
   if attempt==2:raise
   time.sleep(1)
chapters=[]
for sid,name,count in [(1,'الفاتحة',7),(112,'الإخلاص',4),(113,'الفلق',5),(114,'الناس',6),(108,'الكوثر',3),(103,'العصر',3)]:
 text_url=f'https://api.alquran.cloud/v1/surah/{sid}/quran-uthmani';audio_url=f'https://api.alquran.cloud/v1/surah/{sid}/ar.husary'
 text_raw=get(text_url);audio_raw=get(audio_url)
 (root/f'{sid}-text-source.json').write_bytes(text_raw);(root/f'{sid}-audio-source.json').write_bytes(audio_raw)
 texts=json.loads(text_raw)['data'];audio=json.loads(audio_raw)['data'];assert len(texts['ayahs'])==len(audio['ayahs'])==count
 rows=[]
 for t,a in zip(texts['ayahs'],audio['ayahs']):
  assert t['number']==a['number'] and t['numberInSurah']==a['numberInSurah']
  filename=f"{sid}-{t['numberInSurah']}.mp3";destination=root/filename
  if not destination.exists():destination.write_bytes(get(a['audio']))
  assert destination.stat().st_size>1000
  rows.append({'number':t['numberInSurah'],'globalNumber':t['number'],'text':t['text'],'file':filename,'source':a['audio']})
 chapters.append({'number':sid,'name':name,'textSource':text_url,'audioSource':audio_url,'ayahs':rows})
 print('Downloaded surah',sid,'verses',count,flush=True)
(root/'chapters.json').write_text(json.dumps(chapters,ensure_ascii=False,indent=2),'utf8')
for filename,url in [('audio-terms.html','https://alquran.cloud/terms-and-conditions'),('credits.html','https://alquran.cloud/credits'),('text-license.html','https://tanzil.net/docs/text_license')]:
 (root/filename).write_bytes(get(url))
print('All requested recordings and source text saved.')
