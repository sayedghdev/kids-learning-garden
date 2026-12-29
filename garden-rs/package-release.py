from pathlib import Path
import zipfile
root=Path.cwd()
out=root.parent/'distribution/v2.9.0'
files=['VOICE-SOURCES.txt','letter-art.js','letter-coloring-test.cjs','variants-test.cjs','movement-test.cjs','alphabet-song-test.cjs','crop-movement-zoom.py','Cargo.toml','game.rs','quran.js','fetch-quran.py','QURAN-SOURCES.txt','quran-test.cjs','quran-chunks-test.cjs','quran-pause-test.cjs','shape-style-test.cjs','template.html','writing.js','build.py','offline.py','Garden.java','AndroidManifest.xml','android.ps1','parts.json','README.txt','test.cjs','verify.cjs','writing-test.cjs','compatibility-test.cjs','number-shape-test.cjs','coloring-test.cjs','package-release.py']
with zipfile.ZipFile(out/'Kids-Garden-source-2.9.0.zip','w',zipfile.ZIP_DEFLATED) as z:
    for name in files:
        z.write(root/name,'garden-rs/'+name)
    for directory in ['audio','pictures','res','quran']:
        for p in (root/directory).rglob('*'):
            if p.is_file() and p.name not in ['genericWelcome.wav','genericPraise.wav','personalizedPraise.wav','genericPraise-generated-full.mp3']:z.write(p,'garden-rs/'+p.relative_to(root).as_posix())
for variant in ['Kids','Yusef']:
    with zipfile.ZipFile(out/(variant+'-Garden-2.9.0.apk')) as z:
        assert z.read('assets/index.html')==(out/(variant+'-Garden-2.9.0.html')).read_bytes()
with zipfile.ZipFile(out/'Kids-Garden-source-2.9.0.zip') as z:
    assert not any(x.endswith('.jks') for x in z.namelist())
    assert z.read('garden-rs/writing.js')==(root/'writing.js').read_bytes()
    for asset in ['alphabetAr.wav','alphabetEn.wav','moveNew.mp3']:
        assert z.read('garden-rs/audio/'+asset)==(root/'audio'/asset).read_bytes()
    assert 'garden-rs/alphabet-song-test.cjs' in z.namelist()
print('APK HTML matches release; source archive verified, signing key excluded.')
for p in out.iterdir():print(ascii(p.name),p.stat().st_size)
