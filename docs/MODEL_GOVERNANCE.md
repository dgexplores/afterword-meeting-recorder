# Speech model sources and governance

This is an engineering inventory, not legal advice or a rights clearance. Source statements below were checked on 4 December 2026. The Afterword APK bundles the pinned model artifacts; therefore the distribution of the APK also distributes those artifacts.

| Component | Pinned source used by this build | Publisher-declared licence | Notes |
| --- | --- | --- | --- |
| Whisper Base | OpenAI Whisper checkpoint SHA-256 `ed3a0b6b1c0edf879ad9b11b1af5a0e6ab5db9205f891f668f8b0e6c6326e34e` | MIT | [Source repository and licence](https://github.com/openai/whisper/blob/main/LICENSE) |
| Whisper Base Hinglish fine-tune | `abhishekgautamm/whisper-base-hinglish`, revision `c780320f133e2dffccaa95275716506ec3441e89`; SHA-256 `9a8ebe03ab89ffc610ca0d724fcaa68ef229b32f1cfa2e766f58eac45019741c` | MIT declared in model metadata | The model card lists the corpora below and says their licences must be checked before commercial use. The publisher's declared model licence does not resolve the separate data terms. |
| Pyannote segmentation 3.0 | Sherpa ONNX release archive SHA-256 `24615ee884c897d9d2ba09bb4d30da6bb1b15e685065962db5b02e76e4996488` | MIT for `pyannote/segmentation-3.0` | [Model card and access conditions](https://huggingface.co/pyannote/segmentation-3.0); Afterword uses a pinned public Sherpa ONNX conversion. |
| 3D-Speaker ERes2Net embedding | Sherpa ONNX release asset SHA-256 `f1ee61be04000b50392a63442e5dd9feaea7e81dddd494d3647cf1c3d88a1498` | Apache 2.0 for 3D-Speaker | [Project and licence](https://github.com/modelscope/3D-Speaker/blob/main/LICENSE) |
| Sherpa ONNX exporter/runtime | Export scripts pinned to commit `64754d7a242107e4c570ac7eec4ab866ac52e2e7` | Apache 2.0 | [Source and licence](https://github.com/k2-fsa/sherpa-onnx/blob/master/LICENSE) |

## Hinglish fine-tune training-data inventory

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

At least one listed training source is expressly restricted to academic research / noncommercial use, and another offers noncommercial audio terms unless separate permission is obtained. The exact IISc, Hindi MUCS, Common Voice revision and other source terms also need confirmation. The fine-tune publisher itself warns that training sources have separate terms. **The current Hinglish fine-tune and any app build that bundles it are not cleared for public, commercial, institute-wide, or app-store distribution.** A private, named-user evaluation should also wait for institute approval and rights-holder review; do not treat the model's MIT metadata as sufficient clearance.

Before any wider distribution, the institute's responsible reviewer should decide whether to (a) obtain written permissions covering training, derived weights and app redistribution, or (b) replace/retrain the Hinglish recognizer using sources with documented compatible terms. Record the decision, exact source revisions, required notices and model hashes here. This inventory is not a legal opinion.

The model card also reports weaker results on long-form conversational Hinglish and read Hindi, and romanized Hindi spelling varies. Synthetic smoke clips do not establish real-meeting accuracy. Keep source audio available for review, correct transcript errors, and check names and important wording before sharing.

The build script writes model notices and this unresolved corpus-review boundary into the generated model pack. The app's **Speech & processing → Model sources & licences** section links to model sources and shows a distribution warning.

An alternative Hindi/Hinglish checkpoint, Udgam Labs Shruti, was screened on bundled synthetic English samples. The publisher declares Apache-2.0 and reports commercially usable training sources, but our local English check was poor and mobile integration still needs validation. See the separate [Shruti evaluation](SHRUTI_MODEL_EVALUATION.md); it is not currently bundled or selected.
