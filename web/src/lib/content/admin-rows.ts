import { withPublishedDates } from './blog'
import type { Post } from './posts'

export type PostState = { slug: string; visible: boolean; publishedAt: string | null }

export type AdminPostRow = { slug: string; title: string; visible: boolean; publishedDate: string; tags: string[] }

export function toAdminRows(posts: Post[], states: PostState[]): AdminPostRow[] {
  const publishedAt = new Map(states.map((state) => [state.slug, state.publishedAt]))
  const visibleSlugs = new Set(states.filter((state) => state.visible).map((state) => state.slug))
  return withPublishedDates(posts, publishedAt).map((post) => ({
    slug: post.slug,
    title: post.title,
    visible: visibleSlugs.has(post.slug),
    publishedDate: post.date,
    tags: post.tags,
  }))
}
