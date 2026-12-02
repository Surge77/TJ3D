# model-src

Source for the 3D figure. `web/scripts/model/build-model.ts` turns `figure_raw.glb` into
`web/public/models/me.glb` (run `npm run build:model` inside `web/`).

| File | What it is |
| --- | --- |
| `concept.webp` | Concept image, FLUX.1-schnell, seed 314 (prompt in `tools/gen_image.py`) |
| `figure_raw.glb` | Image-to-3D output from TRELLIS: 53k triangles, one 2048² base-colour texture, no normals |
| `tools/gen_image.py` | Text → concept image via the `black-forest-labs/FLUX.1-schnell` Hugging Face Space |
| `tools/gen_3d.py` | Concept image → textured GLB via the `trellis-community/TRELLIS` Space |

## Regenerating the figure

```bash
python -m venv .venv && .venv/Scripts/pip install gradio_client==1.13.3
.venv/Scripts/python -I tools/gen_image.py out 314          # concept_314.webp
.venv/Scripts/python -I tools/gen_3d.py out/concept_314.webp out 0 2048
```

Both Spaces run on ZeroGPU. A free Hugging Face account gets a few minutes of GPU per day;
set `HF_TOKEN` to use your account's quota, or leave it unset to use the anonymous quota.
TRELLIS settings used: seed 0, 12 + 12 sampling steps, `mesh_simplify` 0.95, texture 2048.

The figure is a generated stand-in character, not a likeness of a real person.
