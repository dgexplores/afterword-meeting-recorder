# Shruti Hindi model evaluation

This records a local engineering evaluation of Udgam Labs Shruti as a possible replacement for the current Hinglish fine-tune. It is not a rights clearance, production approval, or representative accuracy study.

## Publisher claims and license evidence

- The [model card](https://huggingface.co/udgamlabs/Shruti) and [technical report](https://udgamlabs.com/research/shruti) declare Apache-2.0 for Shruti and Cactus Whistle, and describe 2,732 hours of training speech whose sources the publisher says allow commercial use and publication of trained models.
- The model card says the 29.5 MB model supports Hindi, English, and Hinglish and emits word timestamps through the Cactus engine. It writes Hindi in Devanagari and English words in Latin script.
- The [upstream integration guide](https://github.com/udgamlabs/shruti/blob/main/onnx/docs/integrate.md) says the original engine is available for Android and iOS, but its own C engine path has not been run inside an app. Its Sherpa ONNX route is easier to integrate, but Hindi does not match the reference engine in the published parity checks; the iOS sample has not been run on an iPhone.
- These are publisher statements. Before bundling, preserve the Apache notices and independently review the model and training-data provenance for the institute's intended distribution.

## Local runtime check

The publisher's pinned Shruti file and Cactus macOS arm64 engine were downloaded into the ignored `work/shruti-eval/` directory and matched the SHA-256 values published by the upstream repository:

- `shruti.cact`: `b189e954aaed4a9fd41acbad3ac05e486381e96325b22a4c695b9ea5153d7065`
- Cactus 4.1.0 macOS arm64: `86c7bad785977c79d935a47604e14df0ef9640297b1b1280d93757a15a87f3f5`

The Cactus CLI ran on the app's bundled synthetic English samples and returned token-level word timestamps. The model's automatic language decision returned `hi` on the short English clip and produced a mixed Hindi/English transcript. Forcing `en` yielded “we leave chose it for the meeting date and send the report” against the sample's reference “we need to set the meeting date and send the report.” On the longer synthetic English meeting, forcing `en` produced about 53.7% approximate WER against the bundled reference (136 reference words; lowercase alphanumeric normalization). This is a small synthetic English check, not a general accuracy estimate.

## Decision

Do not replace the current recognizer with Shruti as the app's sole ASR model. Its Hindi/Hinglish performance and small size merit testing on a properly licensed, representative Hindi/Hinglish corpus, while English must continue to use a recognizer that passes the app's English checks. A production integration also needs native Android and physical iPhone tests, speaker alignment, word timing validation, memory/battery checks, and a review of the exact Apache notices and training-data sources. The existing Whisper Hinglish fine-tune remains uncleared as documented in [model governance](MODEL_GOVERNANCE.md).
