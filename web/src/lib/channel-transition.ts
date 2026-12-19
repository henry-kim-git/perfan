export type PanelRect = { top: number; left: number; right: number; bottom: number }
export type ClickLike = { button: number; metaKey: boolean; ctrlKey: boolean; shiftKey: boolean; altKey: boolean }
export type ClipStart = { top: number; right: number; bottom: number; left: number; radius: number }
export type BannerTarget = { top: number; height: number; left: number; right: number }
export type FrameSnapshot = { from: ClipStart; ring: number; ringEnd: number; dim: number; lineTranslates: string[] }

const ROUND_RADIUS = /round\s+(-?\d*\.?\d+)px/
const SCROLL_KEYS = new Set([' ', 'PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown'])

export function archRadius(rect: PanelRect) {
  return Math.min((rect.right - rect.left) / 2, rect.bottom - rect.top)
}

export function radiusFromClip(clipPath: string, fallback: number) {
  const match = ROUND_RADIUS.exec(clipPath)
  if (match) return Number(match[1])
  return clipPath.startsWith('inset(') ? 0 : fallback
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
    top: Math.max(0, Math.round(rect.top - container.top)),
    height: Math.round(rect.bottom - rect.top),
    left: Math.round(rect.left - container.left),
    right: Math.round(container.right - rect.right),
  }
}

export function innerArchRadius(frame: PanelRect, glass: PanelRect) {
  return Math.max(0, archRadius(frame) - (glass.left - frame.left))
}

export function expandedRing(frame: PanelRect, container: PanelRect, ring: number) {
  const scaleX = (container.right - container.left) / (frame.right - frame.left)
  const scaleY = (container.bottom - container.top) / (frame.bottom - frame.top)
  return ring * Math.max(scaleX, scaleY)
}

export function revealClip(radius: number, visible: number) {
  const hidden = Math.round((1 - visible) * 100)
  const rise = radius * visible
  return `inset(${hidden}% 0px 0px 0px round ${radius}px ${radius}px 0px 0px / ${rise}px ${rise}px 0px 0px)`
}

export function shouldIntercept(click: ClickLike) {
  return click.button === 0 && !click.metaKey && !click.ctrlKey && !click.shiftKey && !click.altKey
}

export function isScrollKey(key: string) {
  return SCROLL_KEYS.has(key)
}
