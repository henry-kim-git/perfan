const WIDE_CARD_COUNT = 4
const FIRST_BATCH = 13
const NEXT_BATCH = 9

export const visibleCount = (page: number) => FIRST_BATCH + page * NEXT_BATCH

export const cardSpan = (index: number) => (index < WIDE_CARD_COUNT ? 'wide' : 'narrow')

export const tagHref = (tag: string) => `/blog?${new URLSearchParams({ tag })}`

export function blogTabs(tags: string[], activeTag: string | null) {
  const sorted = [...new Set(tags)].toSorted()
  return [
    { label: '전체', href: '/blog', active: activeTag === null },
    ...sorted.map((tag) => ({ label: tag, href: tagHref(tag), active: tag === activeTag })),
  ]
}
