const BIG_ROWS = 2

const BREAKPOINT_SPANS = [
  { perRow: 3, big: 'md:col-span-4', small: 'md:col-span-3' },
  { perRow: 4, big: 'lg:col-span-5', small: 'lg:col-span-4' },
  { perRow: 5, big: 'xl:col-span-7', small: 'xl:col-span-5' },
  { perRow: 6, big: '3xl:col-span-4', small: '3xl:col-span-3' },
]

export const CARD_GRID_COLUMNS = 'grid-cols-2 md:grid-cols-12 lg:grid-cols-20 xl:grid-cols-35 3xl:grid-cols-24'

export function cardSpanClass(index: number) {
  return BREAKPOINT_SPANS.map(({ perRow, big, small }) => (index < perRow * BIG_ROWS ? big : small)).join(' ')
}

export const CARD_GRID_CLASS = `-mx-1.5 grid gap-y-3 md:-mx-3 md:gap-y-6 ${CARD_GRID_COLUMNS}`
