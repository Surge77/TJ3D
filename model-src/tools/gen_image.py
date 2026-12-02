"""Generate concept images of the figure with FLUX.1-schnell on HF Spaces.

usage: python gen_image.py OUT_DIR SEED [SEED ...]
"""
import os
import shutil
import sys

from gradio_client import Client

PROMPT = os.environ.get("PROMPT") or (
    "semi-realistic stylized 3D character, high-end game cinematic character art, "
    "head and shoulders down to mid torso, an adult South Asian man aged 26, "
    "sharp jawline, defined cheekbones, short trimmed beard, "
    "dark wavy hair swept up with a clean fade on the sides, "
    "calm confident expression with a slight smirk, looking straight into the camera, "
    "oversized charcoal hoodie, matte black over-ear headphones resting around his neck, "
    "thin silver chain, front view, centered, symmetrical, "
    "soft studio lighting, subsurface scattering skin, plain light grey seamless background, "
    "highly detailed, sharp focus"
)


def main() -> None:
    out_dir = sys.argv[1]
    seeds = [int(s) for s in sys.argv[2:]]
    os.makedirs(out_dir, exist_ok=True)
    client = Client("black-forest-labs/FLUX.1-schnell", hf_token=os.environ.get("HF_TOKEN") or None, verbose=False)
    for seed in seeds:
        result = client.predict(
            prompt=PROMPT,
            seed=seed,
            randomize_seed=False,
            width=1024,
            height=1024,
            num_inference_steps=4,
            api_name="/infer",
        )
        path = result[0] if isinstance(result, (list, tuple)) else result
        dest = os.path.join(out_dir, f"concept_{seed}.webp")
        shutil.copy(path, dest)
        print("saved", dest)


if __name__ == "__main__":
    main()
