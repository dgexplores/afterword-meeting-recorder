# Shruti Hindi model evaluation

This records a local engineering evaluation and native integration of Udgam Labs Shruti. It is not a rights clearance, production approval, or representative Hindi/Hinglish accuracy study.

## Publisher claims and license evidence

- The [model card](https://huggingface.co/udgamlabs/Shruti) and [technical report](https://udgamlabs.com/research/shruti) declare Apache-2.0 for Shruti and Cactus Whistle, and describe 2,732 hours of training speech whose sources the publisher says allow commercial use and publication of trained models.
- The model card says the 29.5 MB model supports Hindi, English, and Hinglish and emits word timestamps through the Cactus engine. It writes Hindi in Devanagari and English words in Latin script.
- The [upstream integration guide](https://github.com/udgamlabs/shruti/blob/main/onnx/docs/integrate.md) says the original engine is available for Android and iOS, but its own C engine path has not been run inside an app. Its Sherpa ONNX route is easier to integrate, but Hindi does not match the reference engine in the published parity checks; the iOS sample has not been run on an iPhone.
- These are publisher statements. Before bundling, preserve the Apache notices and independently review the model and training-data provenance for the institute's intended distribution.

## Local runtime check

The pinned Shruti file and Cactus runtime were checked against upstream manifests. The Shruti model SHA-256 is `b189e954aaed4a9fd41acbad3ac05e486381e96325b22a4c695b9ea5153d7065`. The Android ARM64 runtime was compiled and exercised in the current app build; iOS device and simulator framework slices were linked into a successful simulator build.

- `shruti.cact`: `b189e954aaed4a9fd41acbad3ac05e486381e96325b22a4c695b9ea5153d7065`
- Cactus 4.1.0 macOS arm64: `86c7bad785977c79d935a47604e14df0ef9640297b1b1280d93757a15a87f3f5`


The Cactus CLI ran on the app's bundled synthetic English samples and returned token-level word timestamps. The model's automatic language decision returned `hi` on the short English clip and produced a mixed Hindi/English transcript. Forcing `en` yielded “we leave chose it for the meeting date and send the report” against the sample's reference “we need to set the meeting date and send the report.” On the longer synthetic English meeting, forcing `en` produced about 53.7% approximate WER against the bundled reference (136 reference words; lowercase alphanumeric normalization). This is a small synthetic English check, not a general accuracy estimate.

The initial integrated Android release candidate used multilingual Whisper Base for the eight-second English sample and failed its 25% smoke threshold at 127% WER. The matching iOS Simulator check failed at 145% WER. Desktop Whisper Base produced a near match, while English-only Base.en produced “We need to check the meeting date and send the report.” After adding a separate Base.en ONNX model for clips of ten seconds or less, the current Android API 36 emulator smoke passed at 9% WER (one speaker, 11 timed words), and the current iPhone 18 Pro Simulator smoke passed at 9% WER (one speaker, 11 timed words). The 86-second multilingual meeting remained 24% WER on Android and 15% on Simulator, each with two speakers and aligned words. These are bundled synthetic checks, not real-world accuracy evidence.

## Hindi fallback check: bundled multilingual Whisper Base

On 5 December 2026, the bundled multilingual Whisper Base int8 ONNX files were evaluated offline with Sherpa ONNX 1.13.8 on the first 20 rows of Google FLEURS `hi_in` validation. The public dataset card declares CC BY 4.0 ([dataset card](https://huggingface.co/datasets/google/fleurs)); audio and reference text were retrieved through the Hugging Face datasets server and pinned to dataset revision `70bb2e84b976b7e960aa89f1c648e09c59f894dd`. With language fixed to Hindi (`hi`), the 20 read-speech clips (504 normalized reference words) scored 100.6% micro-WER using NFKC, lowercase, punctuation-to-space, and whitespace tokenization. Outputs included Romanized Hindi, Urdu-script fragments, translations into English, and unrelated text. Because the reference is Devanagari, Romanized Hindi counts as an exact-script word error even when the spoken words are similar. This is a small read-speech set, not conversational Hinglish, but it is strong evidence that simply routing iOS Hindi speech to the bundled Whisper Base model is not an acceptable production fallback. The result rows are checked in at [whisper-base-fleurs-hi-first20.jsonl](evidence/whisper-base-fleurs-hi-first20.jsonl); `tools/evaluate_hindi_fallback.py` and `tools/whisper-evaluation-requirements.txt` reproduce the evaluation. Run with Python 3.12 after the normal model pack is available:

```sh
python3.12 -m venv /tmp/afterword-whisper-eval
/tmp/afterword-whisper-eval/bin/pip install -r tools/whisper-evaluation-requirements.txt
/tmp/afterword-whisper-eval/bin/python tools/evaluate_hindi_fallback.py --count 20
```

## Decision

The current source routes selected Hindi/Hinglish speech to Shruti, English speech to multilingual Whisper Base, and short English clips to Whisper Base.en; it does not bundle the earlier Whisper Hinglish fine-tune. Keep Shruti's Hindi/Hinglish accuracy provisional until it is evaluated on consented institute speech with agreed thresholds. Do not enable the tested multilingual Whisper Base as an iOS Hindi fallback; the FLEURS check scored 100.6% WER. Short English accuracy is improved by routing clips to Whisper Base.en, but the synthetic result is not a representative benchmark. Remaining gates include physical Android and iPhone recording/playback, interruption/recovery, speaker alignment, word-timing validation, memory/battery checks, representative language evaluation, and institute review of the exact model notices and training-data sources. See [model governance](MODEL_GOVERNANCE.md).

## iOS runtime compatibility investigation

The bundled Cactus 4.1.0 iPhoneOS static library contains an object declaring iOS 27.2, while the app deployment target is iOS 16.4. The official Hugging Face 4.0.0 iPhoneOS archive was checked as a possible older drop-in replacement: its `cactus.cpp.o` also declares iOS 27.2, and its header omits `cactus_set_threads`, which the app's common C++ integration calls. Its archive SHA-256 is `45e3832c6ed61fc00981e17a0ad7d1ffb795a8e98baf52cee9deb8b9d75c1991`. Do not lower or rewrite the object metadata to bypass the platform requirement.

An additional source-build evaluation was completed against [`cactus-compute/engine` tag `v2.2.2`](https://github.com/cactus-compute/engine/tree/v2.2.2), commit `2cfcdb8568eb9192323b27fd0012a834517b4419`. Its Apple build script targets iOS 16.4 and successfully produced static ARM64 device and Simulator libraries with the local Xcode toolchain. This proves that the source tree can compile for the app's deployment target; it does not make it a compatible replacement.

The C API differs from the vendored 4.1 runtime: the current app calls `cactus_load` with the model archive bytes and passes float PCM to its transcription function, while engine v2.2.2 initializes a model handle from a Cactus bundle directory and transcribes an audio path or PCM byte buffer. Its model loader requires `components/manifest.json`; the app's existing model pack contains a single `shruti.cact` archive, not that bundle directory. The engine's model type enum also exposes Whisper, Moonshine, and Parakeet variants, but no Cactus Whistle model type. The upstream Shruti repository also lists `shruti.safetensors`, but no conversion to a v2.2.2 runnable bundle, iOS integration, word-alignment parity, or transcript accuracy run has been completed. Do not replace the current runtime with these freshly built libraries until the exact Shruti model can run with language behavior and word timestamps preserved, then passes device tests.

The source engine's [`LICENSE`](https://github.com/cactus-compute/engine/blob/v2.2.2/LICENSE) is a custom license, not Apache-2.0. It explicitly grants use to educational institutions and students, subject to its notice and other terms; institute distribution and future non-educational/public use still need review. The current Afterword candidate remains on its pinned Cactus runtime artifact.

An alternate Sherpa-ONNX Moonshine export for Shruti Hindi was downloaded from the publisher's `Shruti-ONNX` repository at revision `77a3b4cdb7e3c80e7ba4dc814853c8474788df97` and run with Sherpa ONNX 2.0.3 against the app's bundled 86-second synthetic English meeting. It returned 87 words against 136 reference words (102 edit errors; 75.0% WER under lowercase ASCII word normalization) and no token timestamps. This single synthetic check is not a Hindi/Hinglish benchmark, but the result and missing word alignment are insufficient to replace the existing runtime in a meeting transcript where turns must link back to audio. The publisher also reports lower Hindi parity for its ONNX/Sherpa variant and says its iOS sample has not been run on iPhone or Simulator. Keep this route disabled until it passes agreed accuracy, alignment, iOS runtime, long-audio, and real-device checks.

Current conclusion: the iOS phone build remains blocked on a Cactus runtime that both supports the bundled Shruti model and targets iOS 16.4, or on a fully evaluated replacement meeting the same transcript and timing requirements. Do not publish a Simulator-only app as an iPhone-capable pilot.


## Browser/WASM alternative check

The Shruti publisher also ships a [browser/WASM example](https://github.com/udgamlabs/shruti/tree/dc06b81e93a368487118324788a3bede23530dfc/examples/browser). I ran that exact `needle.js`/`needle.wasm` engine against the app’s 86-second bundled two-speaker sample and pinned `shruti.cact`, fully offline. With English forced and word timestamps enabled, the engine loaded successfully and returned word times, but the transcript scored 57.3% WER (131 reference words) using the app’s English normalization, and it returned no speaker identities. The browser example therefore does not meet the app’s transcript or speaker-attribution requirements and is not an acceptable iPhone runtime substitute. This was a local macOS Node/WASM check, not an iPhone WebKit or device test.

The tested upstream engine files were `needle.js` SHA-256 `a675c66f506a1b6f922d852c0cc0b82a843ce9d0fab6a80a408106f516df126f` and `needle.wasm` SHA-256 `a6f87da3e7a9e83c13982979f115cf0afa4b1a63641e58f31aa87dec8afd13d2`. The app continues to require a compatible native iPhoneOS runtime or a different model/runtime combination that passes the same accuracy, timing, and diarization checks.
