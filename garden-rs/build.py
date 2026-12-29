from pathlib import Path as P
import re,json,base64,wave,subprocess,shutil
from offline import compile_rules, javascript_rules
enc=lambda data:base64.b64encode(data).decode()
out=P("../distribution/v2.9.0")
out.mkdir(exist_ok=True,parents=True)
if shutil.which("cargo") and shutil.which("rustup") and b"wasm32-unknown-unknown" in subprocess.check_output(["rustup","target","list","--installed"]):
    subprocess.run(["cargo","build","--release","--offline","--target","wasm32-unknown-unknown"],check=True)
    wasm=P("target/wasm32-unknown-unknown/release/yusef_garden.wasm").read_bytes()
else:
    print("Rust toolchain unavailable; using existing offline expression compiler.")
    wasm=compile_rules(P("game.rs").read_text("utf8"))
parts=json.loads(P("parts.json").read_text())
bank={k:[enc(P("audio",k+(".wav" if k in ("alif3","genericWelcome","genericPraise","personalizedPraise","alphabetAr","alphabetEn") else ".mp3")).read_bytes()),v] for k,v in parts.items()}
pictures=[enc(P("pictures",str(i)+".webp").read_bytes()) for i in range(250)]
chapters=json.loads(P("quran/chapters.json").read_text("utf8"))
for chapter in chapters:
    for ayah in chapter["ayahs"]:
        ayah["audio"]=enc(P("quran",ayah["file"]).read_bytes())
shape_crops=[enc((P("pictures/realistic-shapes")/f"shape-{i:02}.png").read_bytes()) for i in range(15)]
movement_frames={gender:[enc((P("pictures/movement-3d-zoom")/f"{gender}-{i:02}.png").read_bytes()) for i in range(1,23)] for gender in ("girl","boy")}
assert all(len(frames)==22 for frames in movement_frames.values())
s=P("template.html").read_text("utf8").replace("__REALISTIC_SHAPES__",json.dumps(shape_crops)).replace("__MOVEMENT_FRAMES__",json.dumps(movement_frames)).replace("__QURAN_JS__",P("quran.js").read_text("utf-8-sig").replace("__QURAN_DATA__",json.dumps(chapters,ensure_ascii=False))).replace("__QURAN_FONT__",enc(P("quran/AmiriQuran.ttf").read_bytes())).replace("__QURAN_FONT_LICENSE__",P("quran/Amiri-OFL.txt").read_text("utf8")).replace("__LETTER_ART_JS__",P("letter-art.js").read_text("utf8")).replace("__WRITING_JS__",P("writing.js").read_text("utf-8-sig")).replace("__RULES_JS__",javascript_rules(P("game.rs").read_text("utf8"))).replace("__PICS__",json.dumps(pictures)).replace("__WASM__",enc(wasm)).replace("__AUDIO__",json.dumps(bank))
# Kids uses the short ElevenLabs Mohsen phrase; Yusef keeps the original full recording.
assert len(parts['extra'])==17, 'Approved original-voice crop is required'
generic=s.replace("return 'genericWelcome:0'","return []")
(out/"Kids-Garden-2.9.0.html").write_text(generic,"utf8")


personal=s.replace("Dr Kids","Dr Kids Yussif").replace("DR KIDS · 2.9.0","DR KIDS YUSSIF · 2.9.0").replace("برافو عليك شاطر!","برافو عليك يا يوسف!").replace("return ['kidsPraise:0']","return ['extra:0']").replace("return 'genericWelcome:0'","return 'act:0'")
(out/"Yusef-Garden-2.9.0.html").write_text(personal,"utf8")
