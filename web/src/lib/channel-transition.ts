export type PanelRect = { top: number; left: number; right: number; bottom: number }
export type Viewport = { width: number; height: number }
export type ClickLike = { button: number; metaKey: boolean; ctrlKey: boolean; shiftKey: boolean; altKey: boolean }
export type ClipStart = { top: number; right: number; bottom: number; left: number; radius: number }
export type BannerTarget = { top: number; height: number }

const ROUND_RADIUS = /round\s+(-?\d*\.?\d+)px/
const SCROLL_KEYS = new Set([' ', 'PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown'])

export function archRadius(rect: PanelRect) {
  return Math.min((rect.right - rect.left) / 2, rect.bottom - rect.top)
}

export function radiusFromClip(clipPath: string, fallback: number) {
  const match = ROUND_RADIUS.exec(clipPath)
  return match ? Number(match[1]) : fallback
}

export function clipFromRect(rect: PanelRect, viewport: Viewport, radius: number): ClipStart {
  return {
    top: rect.top,
    right: viewport.width - rect.right,
    bottom: viewport.height - rect.bottom,
    left: rect.left,
    radius,
  }
}

export function bannerTarget(rect: { top: number; height: number }): BannerTarget {
  return { top: Math.max(0, Math.round(rect.top)), height: Math.round(rect.height) }
}

export function shouldIntercept(click: ClickLike) {
  return click.button === 0 && !click.metaKey && !click.ctrlKey && !click.shiftKey && !click.altKey
}

export function isScrollKey(key: string) {
  return SCROLL_KEYS.has(key)
}
