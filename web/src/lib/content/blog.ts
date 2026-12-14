import type { Post } from './posts'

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
