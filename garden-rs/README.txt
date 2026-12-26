Kids / Yusef Garden 2.7.3 — 2026-12-26

CURRENT RELEASE:
- Both editions are available. Generic temporary praise is برافو عليك, cropped at 0.82s from the original ElevenLabs Mohsen recording. The original MP3 bytes are unchanged.
- Yusef keeps the complete original 1.67s phrase. Generic home does not play the personalized welcome.
- No new speech was generated. See VOICE-SOURCES.txt for provenance, hash and crop timings.
- Build both HTML files with python build.py; build each APK with android.ps1 -Variant Kids or -Variant Yusef.
- Earlier entries below are historical, including the now-resolved generic audio blocker.

Yusef Garden 2.7.1 — 2026-12-26

VOICE CORRECTION:
- Restores the exact original ElevenLabs Mohsen praise from audio/extra.mp3, slice [0,1.67]. No regeneration, resampling, speed, pitch or gain changes.
- Original file: ElevenLabs_2026-12-20T12_12_25_Mohsen - Egyptian Arabic Narrator_pvc_s50_sim75_v4.mp3.
- System-generated greeting/praise entries are removed from the embedded bank and source archive. No system speech generation is permitted for this game.
- Only Yusef-Garden 2.7.1 is emitted. The generic edition is pending new ElevenLabs Mohsen recordings; the approved generic recordings are not available yet. Do not use 2.7.0 as the corrected generic audio release.
- Build: python build.py; powershell -File android.ps1 -Variant Yusef.
- Tests now target the corrected Yusef release. variants-test.cjs verifies original audio SHA256, slice timing, actual playback routing, and writing feedback.

The prior feature history and validation limits follow:

Kids / Yusef Garden 2.7.0 — 2026-12-26

Source: garden-rs/game.rs (Rust game rules), template.html (existing UI/audio), writing.js (new drawing UI).

Layout retained from 2.3.1: the four main sections appear in a compact 2-by-2 grid. Pen training is a fifth, equally sized square centered below. Removed inherited flex gap that forced wrapping into one column.

New in 2.7.0:
- Both Kids-Garden and Yusef-Garden HTML/APK variants are built from the same source. Yusef variant keeps the personalized label and says برافو عليك يا يوسف; generic variant says برافو عليك، شاطر. Both contain every fix and new coloring page.
- build.py emits both HTML files. Android builds use isolated variant directories. The Yusef APK retains the previous package ID and signing key for updates.
- Generic UI and app label: بستان الأطفال. In 2.7.0, system speech was mistakenly introduced; this is superseded by the correction above. No child name is used by greeting/praise playback or displayed in the UI.
- Separate Android package eg.garden.kids can coexist with the earlier personalized app; existing app settings stay in that app. Previous release folders are unchanged.
- Fixed all shape thumbnails on older browsers: replaced unsupported Path2D.roundRect with quadratic curves and resetTransform with setTransform.
- New لوّن الصورة button in all 28 Arabic and 26 English letter lessons. 46 original vector pages cover the lesson vocabulary (some objects are shared by both languages). letter-art.js holds editable canvas paths.
- Nine paint colors, recoloring, reset, manual next/wrap and return to lesson. Internal details are protected from painting. Coloring stays open after praise; writing thresholds still apply to writing exercises.
- System speech generation is now disabled.
- node letter-coloring-test.cjs tests all 54 lesson pictures, real shape thumbnail clicks, protected lines/background, recoloring and navigation; repeated with roundRect/resetTransform/WASM/PointerEvent disabled. All 46 vector pictures reviewed in a contact sheet.

Retained from 2.6.0:
- Quran learning room: Al-Fatihah, Al-Ikhlas, Al-Falaq, An-Nas, Al-Kawthar, Al-Asr.
- 28 unchanged per-verse recordings by Mahmoud Khalil Al-Husary, downloaded from the API-returned Al Quran Cloud / Islamic Network CDN URLs and bundled offline.
- Exact quran-uthmani source text, Amiri Quran font embedded offline, verse selection, previous/next, repeat 1/2/3/5 times, complete-surah learning, and a child-repeat pause (same duration as verse, or 3/5/8/12 seconds).
- Audio and pending repeats stop on navigation, mute, hidden page, or Android pause. No microphone recording or pronunciation scoring.
- Provider terms permit personal/educational embedding and downloads; source metadata, recorded terms, font license and full attribution are included in QURAN-SOURCES.txt and quran/. Source links appear in the lesson.
- Runtime requires no network. fetch-quran.py is an optional reproducibility helper; normal builds use bundled files.

Features retained from 2.5.0:
- Coloring room: 12 filled shapes, nine colors, repainting without double counting, manual next shape, reset/close. Coloring stays open so children can keep working.
- Completion percentage: exact integer 1-100, accepts Western/Arabic-Indic/Persian digits, saved locally where available; default 70. Available on the home screen and inside writing boards.
- Applies immediately to active letter, number, shape-tracing and pen exercises. Confirmed completion freezes settings during the transition.
- Rust writing_complete_at export shares the configurable rule with the generated legacy fallback.

Features retained from 2.4.0:
- Number-writing button in every counting lesson, 0 through 10, with Arabic-Indic or Western digits matching the selected language.
- Shape-drawing button in every shape lesson; trace a hollow path built from that lesson's actual shape geometry. All 15 shape/color lessons are supported.
- Shared configurable unique target coverage, praise, reset/close and next-item transition. Number 10 wraps to 0; last shape wraps to first.
- Closing training preserves the ongoing counting lesson.

Previous features:
- Letter lesson buttons open an outlined coloring board for all 28 Arabic / 26 English letters.
- Touch, pen and mouse painting; only unique pixels inside the target count.
- Selected percentage coverage triggers existing recorded praise and advances after 2.4 seconds.
- Each letter has a visual practice partner: complete the lesson letter, then its partner, then advance. Partners indicate approximate visual similarity, not sound equivalence.
- Independent home-screen pen-training hub with 14 selectable exercises: 10 directional/line exercises and circle, square, triangle, rectangle.
- Reset, close, keyboard Escape, focus containment, and cancellation of stale transitions.
- Android Back closes the board before leaving the lesson.

Android 7 changes:
- minSdkVersion and D8 min-api reduced from 26 to 24; versionCode 270.
- Removed async functions, optional chaining, nullish assignments and optional catch bindings from shipped startup code.
- Callback-compatible audio decoding wrapped in Promises.
- Generated JavaScript rules fallback when WebAssembly is absent or cannot instantiate.
- Both browser rule forms come from the same restricted Rust expression source.
- Touch-only drawing/shape rotation, NodeList/Array compatibility helpers, older CSS layout/color fallbacks.
- Existing Arabic vowels, audio sequences, counting, shapes, activities, images and style preference retained.

Build:
cd garden-rs
python build.py
pwsh -File android.ps1 -Variant Kids
pwsh -File android.ps1 -Variant Yusef

Cargo/rustup are not installed in this environment. This release uses the pre-existing offline.py expression compiler, extended to emit the JavaScript fallback. It is NOT a full Rust compiler. Cargo compilation was not verified. If Cargo, rustup and wasm32-unknown-unknown are installed, build.py uses cargo build --release --offline --target wasm32-unknown-unknown.
APK builds with JDK 17 and Android SDK 34 at C:\Android\Sdk. The existing local test signing key was reused; private keys/work output are excluded from the source archive. Retain that key locally for future compatible updates.

Verification performed:
- node quran-test.cjs: all six source texts match stored API responses verbatim; all 28 audio clips decode offline; actual audio playback, font loading, complete chapter/repeat sequences, child pause, cancellation and mute tested in normal and no-WASM modes. Sequence transitions were accelerated in the control-flow tests rather than listening through every repetition.
- Mobile Quran screenshot inspected; no horizontal overflow at 360px.

- node coloring-test.cjs: threshold input, validation, persistence, rule boundaries, application to all exercise kinds, all 12 coloring masks, recoloring, no outside paint, reset/manual next, WASM and fallback.
- node number-shape-test.cjs: all 22 number boards and 15 shape boards, WASM and fallback modes, reset, cancel, next/wrap, count preservation and button entry points.
- Earlier layout check: confirmed equal tile sizes, two columns, centered fifth tile, no horizontal overflow at 320/360/414/768px, and all five destinations open. Mobile screenshot reviewed.
- node test.cjs: existing lesson/audio interruption, all lessons, counting, shape rotation and praise passed (audio references).
- node verify.cjs: offline audio, 250 images, preference persistence and live picture switching passed.
- node writing-test.cjs: 54 letters and all 54 partner boards, 14 paths, outside/repeated-pixel handling, reset, threshold boundaries, two-stage auto-next, cancel, independent hub navigation/completion, WASM/fallback rule parity, actual mouse/touch events passed.
- node compatibility-test.cjs: parsed shipped startup code and checked for the removed modern syntax. This is a targeted audit, not a Chrome 51 emulator.
- 360px mobile screenshot inspected. No horizontal page overflow or uncaught page errors in writing tests.
- APK signature verified; package eg.garden.kids, version 2.7.0 (270), min SDK 24.

Browser tests need Node, Playwright and Chrome. In this workspace Playwright is supplied by the bundled runtime through NODE_PATH.

Remaining validation limitation:
No Android 7 phone or emulator run was available. ADB could not start its local daemon. Modern Chrome tests with selected older APIs disabled do not fully reproduce an old Android WebView. Please install the APK on the affected phone and verify launch, sound, pen input and rotation. Open the standalone HTML in a browser rather than a file preview. Both artifacts embed media and work without network access.

Prior release folders remain intact.
