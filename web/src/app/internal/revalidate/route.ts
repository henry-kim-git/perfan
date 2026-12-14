import { createHash, timingSafeEqual } from 'node:crypto'
import { revalidateTag } from 'next/cache'
import { POST_VISIBILITY_TAG } from '@/lib/content/visibility'

const SECRET_HEADER = 'X-Revalidate-Secret'

const digest = (value: string) => createHash('sha256').update(value).digest()

function hasValidSecret(request: Request) {
  const expected = process.env.REVALIDATE_SECRET
  const actual = request.headers.get(SECRET_HEADER)
  return Boolean(expected) && actual !== null && timingSafeEqual(digest(actual), digest(expected!))
}

export async function POST(request: Request) {
  if (!hasValidSecret(request)) {
    return new Response(null, { status: 401 })
  }
  revalidateTag(POST_VISIBILITY_TAG, { expire: 0 })
  return new Response(null, { status: 204 })
}
