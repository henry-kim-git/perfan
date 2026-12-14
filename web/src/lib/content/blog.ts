import { byNewest, type Post } from './posts'
import { toPublicationDate } from './publication'

export type BlogFilter = { tag?: string | null; series?: string | null }

export function filterPosts(posts: Post[], visibleSlugs: ReadonlySet<string>, { tag, series }: BlogFilter = {}) {
  return posts.filter(
    (post) =>
      visibleSlugs.has(post.slug) && (!tag || post.tags.includes(tag)) && (!series || post.series === series),
  )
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
