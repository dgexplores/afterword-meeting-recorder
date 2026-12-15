# Speech model sources and governance

This is an engineering inventory, not legal advice or a rights clearance. Source statements below were checked on 6 December 2026. The Afterword APK bundles the pinned model artifacts; therefore the distribution of the APK also distributes those artifacts.

| Component | Pinned source used by this build | Publisher-declared licence | Notes |
| --- | --- | --- | --- |
| Whisper Base | OpenAI Whisper checkpoint SHA-256 `ed3a0b6b1c0edf879ad9b11b1af5a0e6ab5db9205f891f668f8b0e6c6326e34e` | MIT | [Source repository and licence](https://github.com/openai/whisper/blob/main/LICENSE) |
| Shruti Hindi/Hinglish recognizer | `udgamlabs/Shruti`, revision `e5d9f8a8c8fa34c11e64fd0b7f6c6f7f96634efe`; SHA-256 `b189e954aaed4a9fd41acbad3ac05e486381e96325b22a4c695b9ea5153d7065` | Apache 2.0 declared by publisher | Android uses the pinned Cactus model. iOS uses the publisher's separately pinned Sherpa ONNX Moonshine export at `udgamlabs/Shruti-ONNX`, revision `77a3b4cdb7e3c80e7ba4dc814853c8474788df97`; the five file hashes are recorded in the pack generator and model evaluation. The [publisher's current Shruti project](https://github.com/udgamlabs/shruti/blob/main/README.md) declares Apache-2.0 for model weights and describes the listed training sources as commercially usable. It records MUCS as CC-BY-4.0 on its rehosted card while noting the original corpus is CC-BY-SA-4.0. Preserve that distinction and have the institute review required attribution and applicable source terms before wider distribution. |
| Cactus native runtime | Cactus 4.1.0 static libraries and headers, pinned source manifests; Apache 2.0 | Apache 2.0 declared by publisher | Android ARM64 only in the current app. iOS excludes this library because its published iPhoneOS object requires iOS 27.2 while the app supports iOS 16.4. |
| Shruti ONNX Hindi runtime | `udgamlabs/Shruti-ONNX`, revision `77a3b4cdb7e3c80e7ba4dc814853c8474788df97`; five pinned hashes in `tools/prepare_offline_models.py` | Apache 2.0 declared by publisher | Used for iOS Hindi/Hinglish via Sherpa ONNX Moonshine. Institute review of model provenance and distribution remains required; it provides window-level, not word-level, timing. |
| Pyannote segmentation 3.0 | Sherpa ONNX release archive SHA-256 `24615ee884c897d9d2ba09bb4d30da6bb1b15e685065962db5b02e76e4996488` | MIT for `pyannote/segmentation-3.0` | [Model card and access conditions](https://huggingface.co/pyannote/segmentation-3.0); Afterword uses a pinned public Sherpa ONNX conversion. |
| 3D-Speaker ERes2Net embedding | Sherpa ONNX release asset SHA-256 `f1ee61be04000b50392a63442e5dd9feaea7e81dddd494d3647cf1c3d88a1498` | Apache 2.0 for 3D-Speaker | [Project and licence](https://github.com/modelscope/3D-Speaker/blob/main/LICENSE) |
| Sherpa ONNX exporter/runtime | Export scripts pinned to commit `64754d7a242107e4c570ac7eec4ab866ac52e2e7` | Apache 2.0 | [Source and licence](https://github.com/k2-fsa/sherpa-onnx/blob/master/LICENSE) |

## Former Hinglish fine-tune training-data inventory

The Whisper Base Hinglish fine-tune described below was removed from the current development model pack. Its source inventory is retained for traceability; it is not a model used by the current source tree.

The model card reports approximately 250 hours across these sources. The table records what the listed sources say; it does not determine whether those terms apply to model weights, or whether the fine-tune can lawfully be bundled or used in this app. Training revisions and provenance are not fully documented by the card, and several sources below have no clearly identified licence for the exact materials used.

| Corpus reported by model card | Source-reported terms/status | Distribution review |
| --- | --- | --- |
| MUCS 2021 Hindi-English and Hindi | Hindi-English train/test rows list CC BY-SA 4.0 on the [official challenge data page](https://navana-tech.github.io/MUCS2021/data.html); that page does not show the same licence for its Hindi rows. | Hindi-English share-alike conditions need review; Hindi data terms unresolved. |
| Common Voice English | The [current Mozilla dataset page](https://commonvoice.mozilla.org/en/datasets) describes current Common Voice datasets as CC0; the model card does not identify the exact Common Voice release used. | Exact revision and applicable terms need confirmation. |
| IISc wSPIRE and SPIRE-SIES | [IISc corpus pages](https://spiredatasets.ee.iisc.ac.in/) describe these datasets and provide access, but the sources checked did not establish a redistribution licence for the exact corpus versions. | Unresolved; obtain written terms from IISc before redistribution. |
| VoiceBench | The [official dataset card](https://huggingface.co/datasets/hlt-lab/voicebench) declares Apache 2.0. | Verify that this is the exact corpus/version used by the fine-tune. |
| FLEURS (listed by the model as evaluation only) | The [Google dataset card](https://huggingface.co/datasets/google/fleurs) declares CC BY 4.0. | Evaluation use is reported, not training; this does not clear the fine-tune. |
| Svarah (listed by the model as evaluation only) | The [AI4Bharat dataset card](https://huggingface.co/datasets/ai4bharat/Svarah) declares CC BY 4.0. | Evaluation use is reported, not training; this does not clear the fine-tune. |
| SLURP | The [dataset maintainer](https://github.com/pswietojanski/slurp) says audio is CC BY-NC 4.0; a less restrictive licence may be requested from the maintainer. Text metadata has separate CC BY 4.0 terms. | Audio is explicitly noncommercial absent separate permission. |
| Timers and Such | Its [Zenodo record](https://zenodo.org/records/4623772) does not surface a licence in the metadata checked; the dataset paper describes CC0. | Confirm the exact archive's terms and attribution before redistribution. |
| HiACC | The [dataset article](https://pmc.ncbi.nlm.nih.gov/articles/PMC12329218/) is open access, but the exact dataset artefact's terms need confirmation against the [Zenodo record](https://zenodo.org/records/15551669). | Unresolved here; do not infer dataset terms solely from the article licence. |
| Fluent Speech Commands | Fluent.ai says [academic research only, CC BY-NC-ND 4.0](https://fluent.ai/fluent-speech-commands-a-dataset-for-spoken-language-understanding-research/) and states the dataset is not authorised for commercial-purpose training/testing/benchmarking/product development. | Explicit research-only / noncommercial restriction; seek written permission for other use. |

The model card also links Svarah, Monsoon en-IN, and FLEURS as evaluation sets, not as training sources. Their terms must not be confused with the training inventory above.

## Distribution gate

At least one source listed for the former fine-tune is expressly restricted to academic research / noncommercial use. That checkpoint was removed from the current development pack. For Shruti, the publisher declares Apache-2.0 and describes its training sources as commercially usable; the institute still needs to review the precise MUCS attribution/licence discrepancy and source notices before wider use. This inventory is not a legal opinion. Do not treat publisher statements alone as institute approval.

Before any wider distribution, the institute's responsible reviewer should decide whether to (a) obtain written permissions covering training, derived weights and app redistribution, or (b) replace/retrain the Hinglish recognizer using sources with documented compatible terms. Record the decision, exact source revisions, required notices and model hashes here. This inventory is not a legal opinion.

The model card also reports weaker results on long-form conversational Hinglish and read Hindi, and romanized Hindi spelling varies. Synthetic smoke clips do not establish real-meeting accuracy. Keep source audio available for review, correct transcript errors, and check names and important wording before sharing.

The build script writes model notices and source-review boundaries into the generated model pack. The app's **Speech & processing → Model sources & licences** section links to model sources and shows a review notice.

The separate [Shruti evaluation](SHRUTI_MODEL_EVALUATION.md) records local model checks and the current native integration status. The present integration is an engineering candidate, not a production approval or representative Hindi/Hinglish accuracy evaluation.
