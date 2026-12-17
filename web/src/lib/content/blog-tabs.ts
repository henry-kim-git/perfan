const WIDE_CARD_COUNT = 4
const FIRST_BATCH = 13
const NEXT_BATCH = 9

export const visibleCount = (page: number) => FIRST_BATCH + page * NEXT_BATCH

export const cardSpan = (index: number) => (index < WIDE_CARD_COUNT ? 'wide' : 'narrow')

export const tagHref = (tag: string, path = '/blog') => `${path}?${new URLSearchParams({ tag })}`

export function blogTabs(tags: string[], activeTag: string | null, path = '/blog') {
  const sorted = [...new Set(tags)].toSorted()
  return [
    { label: '전체', href: path, active: activeTag === null },
    ...sorted.map((tag) => ({ label: tag, href: tagHref(tag, path), active: tag === activeTag })),
  ]
}
