// Builds public/models/me.glb from the raw AI-generated figure in ../model-src/figure_raw.glb.
//
//   npm run build:model        (needs ffmpeg on PATH for the texture re-encode)
//
// Steps: normalise the mesh (base at y=0, centred, FIGURE_HEIGHT tall) → seam-free smooth normals
// → matte material → 2× sharpened JPEG texture → `neck` pivot (shots.ts) → glTF camera + `CameraAction` clip sampled from
// shots.ts → focus-* anchors → meshopt compression.

import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { NodeIO, type Document, type Node, type Scene } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { meshopt, prune } from '@gltf-transform/functions'
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer'
import { FOCUS_POINTS, FRAMES_PER_NODE } from '../../src/data/focusPoints.ts'
import { FPS, samplePath, shotAt } from './camera-path.ts'
import { bounds, normalizeTransform, smoothNormalsByPosition } from './mesh-utils.ts'
import { ASPECT, FIGURE_HEIGHT, FOV, NECK, buildShots } from './shots.ts'

const here = dirname(fileURLToPath(import.meta.url))
const SRC = resolve(here, '../../../model-src/figure_raw.glb')
const OUT = resolve(here, '../../public/models/me.glb')
const JPEG_QUALITY = '3' // ffmpeg -q:v, 2 = best … 31 = worst
// The face sits on small UV islands, so close-ups magnify it ~5×. Upscaling 2× with Lanczos and
// a mild unsharp mask keeps edges (brows, eyes, lips) crisp instead of bilinear-soft.
const TEXTURE_FILTER = 'scale=iw*2:ih*2:flags=lanczos,unsharp=5:5:0.7:5:5:0'

function figureNode(doc: Document): Node {
  const nodes = doc.getRoot().listNodes().filter((n) => n.getMesh())
  if (nodes.length !== 1) throw new Error(`expected one mesh node in the raw figure, found ${nodes.length}`)
  return nodes[0]
}

function normalizeGeometry(node: Node): Float32Array<ArrayBuffer> {
  const prim = node.getMesh()!.listPrimitives()[0]
  const pos = prim.getAttribute('POSITION')!
  const arr = pos.getArray() as Float32Array<ArrayBuffer>
  const { offset, scale } = normalizeTransform(bounds(arr), FIGURE_HEIGHT)
  for (let i = 0; i < arr.length; i += 3) {
    for (let k = 0; k < 3; k++) arr[i + k] = (arr[i + k] + offset[k]) * scale
  }
  pos.setArray(arr)
  return smoothNormalsByPosition(arr, prim.getIndices()!.getArray()!)
}

function reencodeTexture(doc: Document): void {
  for (const tex of doc.getRoot().listTextures()) {
    const image = tex.getImage()
    if (!image || tex.getMimeType() === 'image/jpeg') continue
    const dir = mkdtempSync(join(tmpdir(), 'tejas-model-'))
    try {
      const src = join(dir, 'in.png')
      const dst = join(dir, 'out.jpg')
      writeFileSync(src, image)
      const r = spawnSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', src, '-vf', TEXTURE_FILTER, '-q:v', JPEG_QUALITY, dst])
      if (r.status !== 0) throw new Error(`ffmpeg failed: ${r.stderr?.toString() || r.error}`)
      tex.setImage(new Uint8Array(readFileSync(dst))).setMimeType('image/jpeg').setURI('figure.jpg')
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  }
}

function addCamera(doc: Document, scene: Scene): void {
  const shots = buildShots(FOCUS_POINTS.length)
  const samples = samplePath(shots, FOV, ASPECT)
  const buffer = doc.getRoot().listBuffers()[0]
  const camera = doc
    .createCamera('Camera')
    .setType('perspective')
    .setYFov((FOV * Math.PI) / 180)
    .setZNear(0.03)
    .setZFar(500)
    .setAspectRatio(ASPECT)
  const node = doc.createNode('Camera').setCamera(camera)
  node.setTranslation(samples[0].position).setRotation(samples[0].quaternion)
  scene.addChild(node)

  const times = doc
    .createAccessor('CameraAction_time')
    .setType('SCALAR')
    .setArray(new Float32Array(samples.map((s) => s.frame / FPS)))
    .setBuffer(buffer)
  const translations = doc
    .createAccessor('CameraAction_translation')
    .setType('VEC3')
    .setArray(new Float32Array(samples.flatMap((s) => s.position)))
    .setBuffer(buffer)
  const rotations = doc
    .createAccessor('CameraAction_rotation')
    .setType('VEC4')
    .setArray(new Float32Array(samples.flatMap((s) => s.quaternion)))
    .setBuffer(buffer)
  const tSampler = doc.createAnimationSampler().setInput(times).setOutput(translations).setInterpolation('LINEAR')
  const rSampler = doc.createAnimationSampler().setInput(times).setOutput(rotations).setInterpolation('LINEAR')
  doc
    .createAnimation('CameraAction')
    .addSampler(tSampler)
    .addSampler(rSampler)
    .addChannel(doc.createAnimationChannel().setTargetNode(node).setTargetPath('translation').setSampler(tSampler))
    .addChannel(doc.createAnimationChannel().setTargetNode(node).setTargetPath('rotation').setSampler(rSampler))

  // Focus anchors: the scene's depth of field locks onto these empties.
  const anchor = (name: string, frame: number) =>
    scene.addChild(doc.createNode(name).setTranslation(shotAt(shots, frame).target))
  anchor('focus-0', 0)
  FOCUS_POINTS.forEach((name, i) => anchor(name, (i + 1) * FRAMES_PER_NODE))
  anchor('focus-works', Math.max(...shots.map((s) => s.frame)))
}

async function main(): Promise<void> {
  await MeshoptEncoder.ready
  await MeshoptDecoder.ready
  const io = new NodeIO()
    .registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder })
  const doc = await io.read(SRC)
  const root = doc.getRoot()
  const scene = root.listScenes()[0]
  const buffer = root.listBuffers()[0]

  const figure = figureNode(doc).setName('figure')
  figure.setTranslation([0, 0, 0]).setRotation([0, 0, 0, 1]).setScale([1, 1, 1])
  // Re-parent to the scene root so no inherited transform survives normalisation.
  for (const n of root.listNodes()) if (n !== figure) n.removeChild(figure)
  if (!scene.listChildren().includes(figure)) scene.addChild(figure)
  const mesh = figure.getMesh()!.setName('figure')
  const prim = mesh.listPrimitives()[0]
  const normals = normalizeGeometry(figure)
  prim.setAttribute('NORMAL', doc.createAccessor('figure_normal').setType('VEC3').setArray(normals).setBuffer(buffer))

  const material = prim.getMaterial()!
  // Double-sided: the AI mesh has open cavities around the eyes; with back faces culled you can
  // see through them into the head from low or side angles.
  material.setName('figure').setMetallicFactor(0).setRoughnessFactor(0.78).setDoubleSided(true)
  reencodeTexture(doc)

  scene.addChild(doc.createNode('neck').setTranslation(NECK))

  addCamera(doc, scene)

  // Drop the root wrapper nodes trimesh emits, then compress.
  for (const n of scene.listChildren()) if (!n.getMesh() && !n.getCamera() && n.listChildren().length === 0 && n.getName() === '') scene.removeChild(n)
  await doc.transform(prune({ keepLeaves: true }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }))
  await io.write(OUT, doc)
  const kb = Math.round(readFileSync(OUT).byteLength / 1024)
  console.log(`wrote ${OUT} (${kb} KB) · ${FOCUS_POINTS.length} résumé shots`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
