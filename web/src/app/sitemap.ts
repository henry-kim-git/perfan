import type { MetadataRoute } from 'next'
import { filterPosts } from '@/lib/content/blog'
import { loadBlog } from '@/lib/content/load-blog'
import { fetchAllReviewIds } from '@/lib/music'
import { siteOrigin } from '@/lib/site-origin'
import { buildSitemap } from '@/lib/sitemap'

export const dynamic = 'force-dynamic'

async function readablePosts() {
  const { posts, readable, drafts } = await loadBlog()
  return { posts: filterPosts(posts, readable), drafts }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [blog, reviewIds] = await Promise.all([
    readablePosts().catch(() => ({ posts: [], drafts: new Set<string>() })),
    fetchAllReviewIds().catch(() => []),
  ])
  return buildSitemap(siteOrigin, { ...blog, reviewIds })
}
