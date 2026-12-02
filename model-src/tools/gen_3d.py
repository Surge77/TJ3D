"""Image -> textured GLB with TRELLIS on HF Spaces.

usage: python gen_3d.py IMAGE OUT_DIR [SEED] [TEXTURE_SIZE]
"""
import os
import shutil
import sys

from gradio_client import Client, handle_file


def main() -> None:
    image, out_dir = sys.argv[1], sys.argv[2]
    seed = int(sys.argv[3]) if len(sys.argv) > 3 else 0
    texture_size = int(sys.argv[4]) if len(sys.argv) > 4 else 2048
    os.makedirs(out_dir, exist_ok=True)
    client = Client("trellis-community/TRELLIS", hf_token=os.environ.get("HF_TOKEN") or None, verbose=False)
    client.predict(api_name="/start_session")
    prepped = client.predict(image=handle_file(image), api_name="/preprocess_image")
    shutil.copy(prepped, os.path.join(out_dir, "preprocessed.png"))
    print("preprocessed", prepped)
    video, glb_preview, glb = client.predict(
        image=handle_file(prepped),
        multiimages=[],
        seed=seed,
        ss_guidance_strength=7.5,
        ss_sampling_steps=12,
        slat_guidance_strength=3.0,
        slat_sampling_steps=12,
        multiimage_algo="stochastic",
        mesh_simplify=0.95,
        texture_size=texture_size,
        api_name="/generate_and_extract_glb",
    )
    shutil.copy(glb, os.path.join(out_dir, "figure_raw.glb"))
    vpath = video["video"] if isinstance(video, dict) else video
    shutil.copy(vpath, os.path.join(out_dir, "turntable.mp4"))
    print("saved glb + turntable to", out_dir)


if __name__ == "__main__":
    main()
