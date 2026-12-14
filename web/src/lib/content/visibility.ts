import { apiOrigin } from '../api-origin'

export const POST_VISIBILITY_TAG = 'post-visibility'
const FALLBACK_REVALIDATE_SECONDS = 300

type VisiblePost = { slug: string; publishedAt: string | null }

export const isDraftPreview = () => process.env.NODE_ENV === 'development'

export async function fetchVisibleSlugs(): Promise<Set<string>> {
  const response = await fetch(`${apiOrigin}/api/posts/visible`, {
    next: { tags: [POST_VISIBILITY_TAG], revalidate: FALLBACK_REVALIDATE_SECONDS },
  })
  if (!response.ok) {
    throw new Error(`GET /api/posts/visible failed with ${response.status}`)
  }
  const posts: VisiblePost[] = await response.json()
  return new Set(posts.map((post) => post.slug))
}

export async function fetchPostAccess(slugs: string[]) {
  if (!isDraftPreview()) {
    return { readable: await fetchVisibleSlugs(), drafts: new Set<string>() }
  }
  const visible = await fetchVisibleSlugs().catch(() => new Set<string>())
  return { readable: new Set(slugs), drafts: new Set(slugs.filter((slug) => !visible.has(slug))) }
}
