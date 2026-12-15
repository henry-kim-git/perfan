import { filterPosts } from './content/blog'
import type { Post } from './content/posts'

export type Settled<T> = { ok: true; value: T } | { ok: false }

export function pickLatestPosts(posts: Post[], readable: ReadonlySet<string>, limit: number) {
  return filterPosts(posts, readable).slice(0, limit)
}

export async function settle<T>(promise: Promise<T>): Promise<Settled<T>> {
  try {
    return { ok: true, value: await promise }
  } catch {
    return { ok: false }
  }
}
