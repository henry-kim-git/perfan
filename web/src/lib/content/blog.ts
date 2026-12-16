import { byNewest, type Post } from './posts'
import { toPublicationDate } from './publication'

export type BlogFilter = { tag?: string | null }

export function filterPosts(posts: Post[], visibleSlugs: ReadonlySet<string>, { tag }: BlogFilter = {}) {
  return posts.filter((post) => visibleSlugs.has(post.slug) && (!tag || post.tags.includes(tag)))
}

const CHARS_PER_MINUTE = 500
const RECENT_DAYS = 3
const MS_PER_DAY = 86_400_000
const CODE_BLOCK = /```[\s\S]*?```/g
const IMAGE_SYNTAX = /!\[[^\]]*\]\([^)]*\)/g
const WHITESPACE = /\s/g
const MARKDOWN_SYMBOLS = /[#*_>`~\-|[\]()]/g

export function readingMinutes(body: string) {
  const text = body.replace(CODE_BLOCK, '').replace(IMAGE_SYNTAX, '').replace(MARKDOWN_SYMBOLS, '').replace(WHITESPACE, '')
  return Math.max(1, Math.ceil(text.length / CHARS_PER_MINUTE))
}

export function postDateLabel(date: string, today: string) {
  const daysAgo = Math.round((Date.parse(today) - Date.parse(date)) / MS_PER_DAY)
  if (daysAgo === 0) {
    return '오늘'
  }
  return daysAgo > 0 && daysAgo <= RECENT_DAYS ? `${daysAgo}일 전` : date
}

export type CardPost = {
  slug: string
  title: string
  summary: string
  tags: string[]
  cover: string | null
  dateLabel: string
  minutes: number
  draft: boolean
}

export function toCardPost(post: Post, draft: boolean, today: string): CardPost {
  return {
    slug: post.slug,
    title: post.title,
    summary: post.summary,
    tags: post.tags,
    cover: post.cover,
    dateLabel: postDateLabel(post.date, today),
    minutes: readingMinutes(post.body),
    draft,
  }
}

export { blogTabs, cardSpan, tagHref, visibleCount } from './blog-tabs'

export function adjacentPosts(posts: Post[], slug: string) {
  const index = posts.findIndex((post) => post.slug === slug)
  return {
    newer: index > 0 ? posts[index - 1] : null,
    older: index >= 0 && index < posts.length - 1 ? posts[index + 1] : null,
  }
}

export function withPublishedDates(posts: Post[], publishedAt: ReadonlyMap<string, string | null>) {
  return posts
    .map((post) => {
      const instant = publishedAt.get(post.slug)
      return instant ? { ...post, date: toPublicationDate(instant) } : post
    })
    .toSorted(byNewest)
}
