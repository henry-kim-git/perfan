import { apiOrigin } from '../api-origin'

export const POST_VISIBILITY_TAG = 'post-visibility'
const FALLBACK_REVALIDATE_SECONDS = 300

type VisiblePost = { slug: string; publishedAt: string | null }

export const isDraftPreview = () => process.env.NODE_ENV === 'development'

export async function fetchVisiblePosts(): Promise<Map<string, string | null>> {
  const response = await fetch(`${apiOrigin}/api/posts/visible`, {
    next: { tags: [POST_VISIBILITY_TAG], revalidate: FALLBACK_REVALIDATE_SECONDS },
  })
  if (!response.ok) {
    throw new Error(`GET /api/posts/visible failed with ${response.status}`)
  }
  const posts: VisiblePost[] = await response.json()
  return new Map(posts.map((post) => [post.slug, post.publishedAt]))
}

export async function fetchVisibleSlugs() {
  return new Set((await fetchVisiblePosts()).keys())
}

export async function fetchPostAccess(slugs: string[]) {
  if (!isDraftPreview()) {
    const publishedAt = await fetchVisiblePosts()
    return { readable: new Set(publishedAt.keys()), drafts: new Set<string>(), publishedAt }
  }
  const publishedAt = await fetchVisiblePosts().catch(() => new Map<string, string | null>())
  return { readable: new Set(slugs), drafts: new Set(slugs.filter((slug) => !publishedAt.has(slug))), publishedAt }
}
