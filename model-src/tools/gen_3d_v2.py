"""Image -> textured GLB with TRELLIS.2 on HF Spaces (higher resolution than TRELLIS v1).

usage: python gen_3d_v2.py IMAGE OUT_DIR [SEED] [RESOLUTION] [DECIMATION_TARGET] [TEXTURE_SIZE]
"""
import os
import shutil
import sys

from gradio_client import Client, handle_file


def main() -> None:
    image, out_dir = sys.argv[1], sys.argv[2]
    seed = int(sys.argv[3]) if len(sys.argv) > 3 else 0
    resolution = sys.argv[4] if len(sys.argv) > 4 else "1536"
    decimation = int(sys.argv[5]) if len(sys.argv) > 5 else 300000
    texture_size = int(sys.argv[6]) if len(sys.argv) > 6 else 4096
    os.makedirs(out_dir, exist_ok=True)
    client = Client("microsoft/TRELLIS.2", hf_token=os.environ.get("HF_TOKEN") or None, verbose=False)
    client.predict(api_name="/start_session")
    prepped = client.predict(input=handle_file(image), api_name="/preprocess_image")
    prepped_path = prepped["path"] if isinstance(prepped, dict) else prepped
    shutil.copy(prepped_path, os.path.join(out_dir, "preprocessed.png"))
    print("preprocessed", prepped_path, flush=True)
    client.predict(
        image=handle_file(prepped_path),
        seed=seed,
        resolution=resolution,
        ss_sampling_steps=12,
        shape_slat_sampling_steps=12,
        tex_slat_sampling_steps=12,
        api_name="/image_to_3d",
    )
    print("generated", flush=True)
    glb, _download = client.predict(decimation_target=decimation, texture_size=texture_size, api_name="/extract_glb")
    glb_path = glb["path"] if isinstance(glb, dict) else glb
    shutil.copy(glb_path, os.path.join(out_dir, "figure_raw.glb"))
    print("saved", os.path.join(out_dir, "figure_raw.glb"), flush=True)


if __name__ == "__main__":
    main()
