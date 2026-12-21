import type { Anime } from '@/lib/motion/anime'
import { RISE_EASE, RISE_MS } from '@/lib/channel-transition'

const DESKTOP_QUERY = '(min-width: 64rem)'

export function isStacked() {
  return !window.matchMedia(DESKTOP_QUERY).matches
}

export function collapseSiblings(animate: Anime['animate'], deck: HTMLElement, index: number) {
  const items = Array.from(deck.children).filter((child): child is HTMLElement => child instanceof HTMLElement)
  const clicked = items[index]
  if (!clicked) return []
  const heights = items.map((item) => item.getBoundingClientRect().height)
  const gap = Number.parseFloat(getComputedStyle(deck).rowGap) || 0
  items.forEach((item, position) => {
    item.style.flex = `0 0 ${heights[position]}px`
  })
  const frame = clicked.querySelector<HTMLElement>('[data-frame]')
  if (frame) frame.style.visibility = 'hidden'
  const caption = clicked.querySelector<HTMLElement>('[data-caption]')
  const timing = { duration: RISE_MS, ease: RISE_EASE }
  const siblings = items.flatMap((item, position) => (position === index ? [] : [{ item, height: heights[position] }]))
  siblings.forEach(({ item }) => {
    item.style.overflow = 'hidden'
  })
  return [
    animate(deck, { rowGap: [`${gap}px`, '0px'], ...timing }),
    ...siblings.map(({ item, height }) => animate(item, { flexBasis: [`${height}px`, '0px'], ...timing })),
    ...(caption ? [animate(caption, { opacity: [1, 0], ...timing })] : []),
  ]
}

export function restoreDeck(deck: HTMLElement) {
  deck.style.opacity = ''
  deck.style.rowGap = ''
  Array.from(deck.children).forEach((child) => {
    if (!(child instanceof HTMLElement)) return
    child.style.flex = ''
    child.style.flexBasis = ''
    child.style.overflow = ''
    child.querySelectorAll<HTMLElement>('[data-frame], [data-caption]').forEach((element) => {
      element.style.visibility = ''
      element.style.opacity = ''
    })
  })
}
