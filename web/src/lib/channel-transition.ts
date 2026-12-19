export type PanelRect = { top: number; left: number; right: number; bottom: number }
export type ClickLike = { button: number; metaKey: boolean; ctrlKey: boolean; shiftKey: boolean; altKey: boolean }
export type ClipStart = { top: number; right: number; bottom: number; left: number; radius: number }
export type BannerTarget = { top: number; height: number; left: number; right: number }
export type FrameSnapshot = {
  from: ClipStart
  ring: number
  ringEnd: number
  dim: number
  zoom: number
  lineTranslates: string[]
}

const ROUND_RADIUS = /round\s+(-?\d*\.?\d+)px/
const MATRIX_SCALE = /^matrix(?:3d)?\(\s*(-?\d*\.?\d+(?:e-?\d+)?)/
const SCROLL_KEYS = new Set([' ', 'PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown'])

const STACKED_RADIUS_RATIO = 0.16

export function archRadius(rect: PanelRect) {
  return Math.min((rect.right - rect.left) / 2, rect.bottom - rect.top)
}

export function frameRadius(rect: PanelRect, stacked: boolean) {
  if (!stacked) return archRadius(rect)
  return Math.min(archRadius(rect), Math.round((rect.bottom - rect.top) * STACKED_RADIUS_RATIO))
}

export function radiusFromClip(clipPath: string, fallback: number) {
  const match = ROUND_RADIUS.exec(clipPath)
  if (match) return Number(match[1])
  return clipPath.startsWith('inset(') ? 0 : fallback
}

export function scaleFromTransform(transform: string) {
  const match = MATRIX_SCALE.exec(transform)
  return match ? Number(match[1]) : 1
}

export function clipFromRect(rect: PanelRect, container: PanelRect, radius: number): ClipStart {
  return {
    top: rect.top - container.top,
    right: container.right - rect.right,
    bottom: container.bottom - rect.bottom,
    left: rect.left - container.left,
    radius,
  }
}

export function bannerTarget(rect: PanelRect, container: PanelRect): BannerTarget {
  return {
    top: Math.max(0, rect.top - container.top),
    height: rect.bottom - rect.top,
    left: rect.left - container.left,
    right: container.right - rect.right,
  }
}

export function expandedRing(frame: PanelRect, container: PanelRect, ring: number) {
  const scaleX = (container.right - container.left) / (frame.right - frame.left)
  const scaleY = (container.bottom - container.top) / (frame.bottom - frame.top)
  return ring * Math.max(scaleX, scaleY)
}

export function shouldIntercept(click: ClickLike) {
  return click.button === 0 && !click.metaKey && !click.ctrlKey && !click.shiftKey && !click.altKey
}

export function isScrollKey(key: string) {
  return SCROLL_KEYS.has(key)
}
