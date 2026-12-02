// Vinyl stickers for the figure's face, drawn on a canvas: a coloured badge with a thick white
// die-cut border and a soft drop shadow. Pure data + drawing; placement lives in stickers.ts.

export type StickerShape = 'pill' | 'circle' | 'rect'

export interface StickerArt {
  id: string
  text: string
  shape: StickerShape
  fill: string
  ink: string
  /** Optional accent glyph drawn in `accent` colour (e.g. a heart). */
  accent?: { glyph: string; color: string }
}

export interface StickerPlacement {
  art: StickerArt
  /** Degrees around the head: 0 = straight ahead (+Z), positive toward +X (viewer's right). */
  yaw: number
  /** Degrees above the head centre's horizontal plane. */
  pitch: number
  /** Width in metres. */
  size: number
  /** Degrees of in-plane tilt. */
  roll: number
}

export const STICKERS: StickerPlacement[] = [
  { art: { id: 'rust', text: 'I RUST', shape: 'pill', fill: '#ffffff', ink: '#1b1b1b', accent: { glyph: '♥', color: '#e0322f' } }, yaw: 28, pitch: -6, size: 0.059, roll: -8 },
  { art: { id: 'mcp', text: 'MCP', shape: 'circle', fill: '#151515', ink: '#ffffff' }, yaw: -22, pitch: 22, size: 0.032, roll: 12 },
  { art: { id: 'rag', text: 'RAG', shape: 'rect', fill: '#d7ff3e', ink: '#1b1b1b' }, yaw: -30, pitch: -4, size: 0.042, roll: 10 },
  { art: { id: 'cpp', text: 'C++', shape: 'circle', fill: '#2f6fe0', ink: '#ffffff' }, yaw: 40, pitch: -22, size: 0.032, roll: -14 },
  { art: { id: 'pune', text: 'PUNE', shape: 'pill', fill: '#ff8a3d', ink: '#1b1b1b' }, yaw: -42, pitch: -24, size: 0.042, roll: 18 },
  { art: { id: 'code', text: '</>', shape: 'circle', fill: '#14a36b', ink: '#ffffff' }, yaw: 16, pitch: 24, size: 0.028, roll: -6 },
  { art: { id: 'llm', text: 'LLM', shape: 'rect', fill: '#8b5cf6', ink: '#ffffff' }, yaw: 58, pitch: 8, size: 0.034, roll: 20 },
]

const W = 512

function roundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

/** Aspect (height / width) of the sticker's shape. */
export function stickerAspect(shape: StickerShape): number {
  return shape === 'circle' ? 1 : shape === 'pill' ? 0.42 : 0.62
}

/** Draws a sticker onto a square canvas (transparent outside the die-cut). */
export function drawSticker(ctx: CanvasRenderingContext2D, art: StickerArt): void {
  const h = W * stickerAspect(art.shape)
  const y0 = (W - h) / 2
  const border = 26
  const path = (inset: number) => {
    const x = inset
    const y = y0 + inset
    const w = W - inset * 2
    const hh = h - inset * 2
    if (art.shape === 'circle') {
      ctx.beginPath()
      ctx.arc(W / 2, W / 2, W / 2 - inset, 0, Math.PI * 2)
    } else {
      roundedRect(ctx, x, y, w, hh, art.shape === 'pill' ? hh / 2 : 36)
    }
  }
  ctx.clearRect(0, 0, W, W)
  // White die-cut with a soft shadow.
  ctx.save()
  ctx.shadowColor = 'rgba(0,0,0,0.35)'
  ctx.shadowBlur = 14
  ctx.shadowOffsetY = 4
  ctx.fillStyle = '#ffffff'
  path(10)
  ctx.fill()
  ctx.restore()
  // Badge.
  ctx.fillStyle = art.fill
  path(10 + border)
  ctx.fill()
  // Text (with optional accent glyph between the words, e.g. "I ♥ RUST").
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const fontSize = art.shape === 'circle' ? 150 : h * 0.46
  ctx.font = `900 ${fontSize}px "Helvetica Neue", Arial, sans-serif`
  if (art.accent) {
    const [first, ...rest] = art.text.split(' ')
    const second = rest.join(' ')
    const gap = fontSize * 0.25
    const glyphW = ctx.measureText(art.accent.glyph).width
    const total = ctx.measureText(first).width + glyphW + ctx.measureText(second).width + gap * 2
    let x = W / 2 - total / 2
    ctx.textAlign = 'left'
    ctx.fillStyle = art.ink
    ctx.fillText(first, x, W / 2 + 4)
    x += ctx.measureText(first).width + gap
    ctx.fillStyle = art.accent.color
    ctx.fillText(art.accent.glyph, x, W / 2 + 4)
    x += glyphW + gap
    ctx.fillStyle = art.ink
    ctx.fillText(second, x, W / 2 + 4)
  } else {
    ctx.fillStyle = art.ink
    ctx.fillText(art.text, W / 2, W / 2 + 6, W - border * 2 - 60)
  }
}

export const STICKER_CANVAS_SIZE = W
