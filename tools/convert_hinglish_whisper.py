#!/usr/bin/env python3
"""Convert the pinned Whisper Base Hinglish safetensors checkpoint to OpenAI Whisper format."""

from __future__ import annotations

import argparse
import hashlib
import pathlib
import subprocess
import tempfile

import torch
from safetensors.torch import load_file


MODEL_REVISION = "c780320f133e2dffccaa95275716506ec3441e89"
MODEL_SHA256 = "9a8ebe03ab89ffc610ca0d724fcaa68ef229b32f1cfa2e766f58eac45019741c"
MODEL_URL = f"https://huggingface.co/abhishekgautamm/whisper-base-hinglish/resolve/{MODEL_REVISION}/model.safetensors"
WEIGHT_NAME_MAP = (
    (".self_attn_layer_norm.", ".attn_ln."),
    (".encoder_attn_layer_norm.", ".cross_attn_ln."),
    (".final_layer_norm.", ".mlp_ln."),
    (".self_attn.q_proj.", ".attn.query."),
    (".self_attn.k_proj.", ".attn.key."),
    (".self_attn.v_proj.", ".attn.value."),
    (".self_attn.out_proj.", ".attn.out."),
    (".encoder_attn.q_proj.", ".cross_attn.query."),
    (".encoder_attn.k_proj.", ".cross_attn.key."),
    (".encoder_attn.v_proj.", ".cross_attn.value."),
    (".encoder_attn.out_proj.", ".cross_attn.out."),
    (".fc1.", ".mlp.0."),
    (".fc2.", ".mlp.2."),
)


def convert_key(key: str) -> str:
    if not key.startswith("model."):
        raise ValueError(f"Unexpected Hugging Face Whisper parameter: {key}")
    key = key.removeprefix("model.")
    for source, target in (
        ("encoder.embed_positions.weight", "encoder.positional_embedding"),
        ("decoder.embed_positions.weight", "decoder.positional_embedding"),
        ("decoder.embed_tokens.weight", "decoder.token_embedding.weight"),
        ("encoder.layer_norm.", "encoder.ln_post."),
        ("decoder.layer_norm.", "decoder.ln."),
    ):
        key = key.replace(source, target)
    import re

    key = re.sub(r"\b(encoder|decoder)\.layers\.(\d+)\.", r"\1.blocks.\2.", key)
    for source, target in WEIGHT_NAME_MAP:
        key = key.replace(source, target)
    return key


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", required=True, type=pathlib.Path)
    parser.add_argument("--input", type=pathlib.Path, help="Use a previously downloaded checkpoint during local verification.")
    args = parser.parse_args()
    args.output.parent.mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory(prefix="afterword-hinglish-") as temp_name:
        checkpoint = args.input or (pathlib.Path(temp_name) / "model.safetensors")
        if args.input is None:
            subprocess.run(["curl", "--fail", "--location", "--silent", "--show-error", MODEL_URL, "--output", str(checkpoint)], check=True)
        digest = hashlib.sha256(checkpoint.read_bytes()).hexdigest()
        if digest != MODEL_SHA256:
            raise RuntimeError(f"Whisper Hinglish checkpoint checksum mismatch: {digest}")

        source = load_file(str(checkpoint), device="cpu")
        converted = {convert_key(key): tensor for key, tensor in source.items()}
        dimensions = {
            "n_mels": 80,
            "n_audio_ctx": 1500,
            "n_audio_state": 512,
            "n_audio_head": 8,
            "n_audio_layer": 6,
            "n_vocab": 51865,
            "n_text_ctx": 448,
            "n_text_state": 512,
            "n_text_head": 8,
            "n_text_layer": 6,
        }
        from whisper.model import ModelDimensions, Whisper

        model = Whisper(ModelDimensions(**dimensions))
        model.load_state_dict(converted, strict=True)
        # Check the pinned source-model architecture before saving an exporter checkpoint.
        if len(converted) != 245 or tuple(model.alignment_heads.shape) != (6, 8):
            raise RuntimeError("Whisper Hinglish checkpoint architecture did not match the pinned Base model.")
        torch.save({"dims": dimensions, "model_state_dict": converted}, args.output)

    print(f"Created {args.output} ({args.output.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()
