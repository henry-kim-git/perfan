import { byNewest, type Post } from './posts'
import { toPublicationDate } from './publication'

export type BlogFilter = { tag?: string | null }

export function filterPosts(posts: Post[], visibleSlugs: ReadonlySet<string>, { tag }: BlogFilter = {}) {
  return posts.filter((post) => visibleSlugs.has(post.slug) && (!tag || post.tags.includes(tag)))
}

const WIDE_CARD_COUNT = 4

export const cardSpan = (index: number) => (index < WIDE_CARD_COUNT ? 'wide' : 'narrow')

export function blogTabs(tags: string[], activeTag: string | null) {
  const sorted = [...new Set(tags)].toSorted()
  return [
    { label: '전체', href: '/blog', active: activeTag === null },
    ...sorted.map((tag) => ({
      label: tag,
      href: `/blog?${new URLSearchParams({ tag })}`,
      active: tag === activeTag,
    })),
  ]
}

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
