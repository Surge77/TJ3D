# TJ3D

Tejas Deshmane's 3D résumé. Scrolling is the camera move: an AI-generated figure on a museum
plinth turns to face each résumé entry as it scrolls past, its head follows your cursor, and the
projects gallery slides in at the end.

**Live:** https://surge77.github.io/TJ3D/ (deployed from `main` by GitHub Actions)

![TJ3D hero: the figure on its plinth behind the About copy](web/public/og.jpg)

## Run it

```bash
cd web
npm install
npm run dev          # http://localhost:5173
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server |
| `npm test` | Vitest: camera path, mesh helpers, scroll mapping, head-turn shader patch, site data |
| `npm run typecheck` | `tsc -b` for the app and the build scripts |
| `npm run lint` | ESLint |
| `npm run build` | Typecheck + production build to `web/dist` |
| `npm run build:model` | Rebuild `public/models/me.glb` from `model-src/` (needs ffmpeg) |

Node 20.19+ (CI uses 22). No backend, no API keys.

## How it works

```
model-src/figure_raw.glb ──▶ npm run build:model ──▶ web/public/models/me.glb
   (AI-generated bust)       normalise · normals ·      figure + glTF camera
                             camera path · anchors ·     + CameraAction clip
                             meshopt                     + focus-* anchors + neck
```

- **The camera is a glTF animation.** `scripts/model/shots.ts` defines one orbit shot per résumé
  entry (azimuth, elevation, distance, target, where the target sits on screen).
  `camera-path.ts` interpolates them with Catmull-Rom splines and bakes a `CameraAction` clip:
  frame 0 is the hero, frame 50·k is entry k, the tail is the works gallery.
- **Scroll scrubs the clip.** `src/scene/scrollFrame.ts` maps scroll position to a frame, holding
  still for a stretch at each stop. `Figure.tsx` scrubs the clip, follows the focus anchors with
  depth of field, and adds mouse parallax.
- **Head follows the cursor.** The bust is one mesh, so `headTurn.ts` patches the vertex shader:
  vertices above the neck rotate about it, blended over a band so the hood bends.
- **Content is data.** Hero copy in `src/data/profile.ts`, résumé in `src/data/resume.ts`,
  projects in `src/data/works.ts` plus one write-up per project in `src/content/works/<slug>.md`.
  Tests fail if the résumé and camera stops disagree, or a project has no write-up.

## Changing things

| To change | Edit |
| --- | --- |
| Hero copy, name, corner labels | `web/src/data/profile.ts` |
| Résumé entries | `web/src/data/resume.ts`, then `FOCUS_POINTS` and the shots in `scripts/model/shots.ts` if the count changes, then `npm run build:model` |
| Camera stops | `web/scripts/model/shots.ts`, then `npm run build:model` |
| Projects | `web/src/data/works.ts` + `web/src/content/works/<slug>.md` |
| Colours, fonts | `web/src/styles/base.css` (tokens), `web/src/scene/Background.tsx` (backdrop) |
| Lights, depth of field | `web/src/scene/Lights.tsx`, `web/src/scene/PostFX.tsx` |
| The figure | regenerate it (`model-src/README.md`), then `npm run build:model` |

## Credits

The scroll-driven scene engine comes from
[dayinji/sen-3d-resume](https://github.com/dayinji/sen-3d-resume) by Sen Zheng (MIT). This repo
keeps that code's licence notice and contains none of the original author's personal content.
See [NOTICE](NOTICE) for third-party assets.
