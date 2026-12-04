# Speech model sources and governance

This page records the third-party speech and speaker models bundled by Afterword. It is an engineering inventory, not legal advice or a rights clearance. Source details were checked on 4 December 2026.

| Component | Pinned source used by this build | Publisher-declared licence | Notes |
| --- | --- | --- | --- |
| Whisper Base | OpenAI Whisper checkpoint SHA-256 `ed3a0b6b1c0edf879ad9b11b1af5a0e6ab5db9205f891f668f8b0e6c6326e34e` | MIT | [Source repository and licence](https://github.com/openai/whisper/blob/main/LICENSE) |
| Whisper Base Hinglish fine-tune | `abhishekgautamm/whisper-base-hinglish`, revision `c780320f133e2dffccaa95275716506ec3441e89`; SHA-256 `9a8ebe03ab89ffc610ca0d724fcaa68ef229b32f1cfa2e766f58eac45019741c` | MIT declared by publisher | [Model card](https://huggingface.co/abhishekgautamm/whisper-base-hinglish). The card identifies several third-party training corpora and says their separate licences should be checked before commercial use. That corpus-rights review has not been completed. |
| Pyannote segmentation 3.0 | Sherpa ONNX release archive SHA-256 `24615ee884c897d9d2ba09bb4d30da6bb1b15e685065962db5b02e76e4996488` | MIT for `pyannote/segmentation-3.0` | [Model card and access conditions](https://huggingface.co/pyannote/segmentation-3.0). The model is gated upstream; Afterword uses a pinned public Sherpa ONNX conversion. |
| 3D-Speaker ERes2Net embedding | Sherpa ONNX release asset SHA-256 `f1ee61be04000b50392a63442e5dd9feaea7e81dddd494d3647cf1c3d88a1498` | Apache 2.0 for 3D-Speaker | [Project and licence](https://github.com/modelscope/3D-Speaker/blob/main/LICENSE). |
| Sherpa ONNX exporter/runtime | Export scripts pinned to commit `64754d7a242107e4c570ac7eec4ab866ac52e2e7` | Apache 2.0 | [Source and licence](https://github.com/k2-fsa/sherpa-onnx/blob/master/LICENSE). |

## Distribution gate

The model-card licence field alone does not establish that every training corpus or derivative weight can be redistributed in every intended context. Before public, commercial, or app-store distribution, review the current licence and terms for each Hinglish training corpus and the exact redistributed model artifacts with the institute's responsible reviewer. Record the decision and required notices here. Until that review is complete, treat broad distribution of the Hinglish model as not cleared.

The model cards also describe accuracy limits that matter to users: Hinglish spelling varies, long-form conversation and read Hindi are harder cases, and synthetic smoke clips are not an accuracy benchmark. The app therefore keeps source audio available for review, permits transcript edits, and warns users to check names and important wording.

The build script writes the model notices and this unresolved corpus-review boundary into the generated model pack. The app's **Speech & processing → Model sources & licences** section links to the model sources and displays the distribution warning.
