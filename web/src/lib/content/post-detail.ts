export const POST_ARTICLE_ID = 'post-article'

type HeadingOffset = { id: string; top: number }

type ProgressInput = { scrollY: number; articleTop: number; articleHeight: number; viewportHeight: number }

export function formatPostDate(date: string) {
  const [year, month, day] = date.split('-').map(Number)
  return `${year}년 ${month}월 ${day}일`
}

export function activeHeadingId(headings: HeadingOffset[], line: number, atBottom = false) {
  if (atBottom) {
    return headings.at(-1)?.id ?? null
  }
  const passed = headings.filter((heading) => heading.top <= line)
  return (passed.at(-1) ?? headings[0])?.id ?? null
}

export function readingProgress({ scrollY, articleTop, articleHeight, viewportHeight }: ProgressInput) {
  const scrollable = articleHeight - viewportHeight
  if (scrollable <= 0) {
    return 1
  }
  return Math.min(1, Math.max(0, (scrollY - articleTop) / scrollable))
}
