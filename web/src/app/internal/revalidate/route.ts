import { createHash, timingSafeEqual } from 'node:crypto'
import { revalidateTag } from 'next/cache'
import { POST_VISIBILITY_TAG } from '@/lib/content/visibility'
import { MUSIC_REVIEWS_TAG, musicReviewTag } from '@/lib/music'

const SECRET_HEADER = 'X-Revalidate-Secret'

type Change = { scope?: unknown; deletedReviewId?: unknown }

const digest = (value: string) => createHash('sha256').update(value).digest()

function hasValidSecret(request: Request) {
  const expected = process.env.REVALIDATE_SECRET
  const actual = request.headers.get(SECRET_HEADER)
  return Boolean(expected) && actual !== null && timingSafeEqual(digest(actual), digest(expected!))
}

function revalidateMusicReviews({ deletedReviewId }: Change) {
  revalidateTag(MUSIC_REVIEWS_TAG, 'max')
  if (typeof deletedReviewId === 'number') {
    revalidateTag(musicReviewTag(deletedReviewId), { expire: 0 })
  }
}

export async function POST(request: Request) {
  if (!hasValidSecret(request)) {
    return new Response(null, { status: 401 })
  }
  const body = await request.text()
  const change: Change = body ? JSON.parse(body) : {}
  if (change.scope === MUSIC_REVIEWS_TAG) {
    revalidateMusicReviews(change)
  } else {
    revalidateTag(POST_VISIBILITY_TAG, { expire: 0 })
  }
  return new Response(null, { status: 204 })
}
