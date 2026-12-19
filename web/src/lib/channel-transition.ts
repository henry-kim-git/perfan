export type PanelRect = { top: number; left: number; right: number; bottom: number }
export type Viewport = { width: number; height: number }
export type ClickLike = { button: number; metaKey: boolean; ctrlKey: boolean; shiftKey: boolean; altKey: boolean }

export const FULL_INSET = 'inset(0px 0px 0px 0px round 0px)'

export function insetFromRect(rect: PanelRect, viewport: Viewport, radius: number) {
  const right = viewport.width - rect.right
  const bottom = viewport.height - rect.bottom
  return `inset(${rect.top}px ${right}px ${bottom}px ${rect.left}px round ${radius}px)`
}

export function shouldIntercept(click: ClickLike) {
  return click.button === 0 && !click.metaKey && !click.ctrlKey && !click.shiftKey && !click.altKey
}
