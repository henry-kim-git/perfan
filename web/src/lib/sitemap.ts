import type { MetadataRoute } from 'next'
import { CHANNELS } from './channels'

type SitemapInput = {
  posts: { slug: string; date: string }[]
  drafts: ReadonlySet<string>
  reviewIds: number[]
}

export function buildSitemap(origin: string, { posts, drafts, reviewIds }: SitemapInput): MetadataRoute.Sitemap {
  return [
    { url: `${origin}/` },
    ...CHANNELS.map((channel) => ({ url: `${origin}${channel.href}` })),
    ...posts
      .filter((post) => !drafts.has(post.slug))
      .map((post) => ({ url: `${origin}/blog/${post.slug}`, lastModified: post.date })),
    ...reviewIds.map((id) => ({ url: `${origin}/music/reviews/${id}` })),
  ]
}
