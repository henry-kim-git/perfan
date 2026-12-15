import { describe, expect, it } from 'vitest'
import type { Post } from './content/posts'
import { pickLatestPosts, settle } from './home'

const post = (slug: string): Post => ({
  slug,
  title: slug,
  date: '2026-01-01',
  summary: '',
  tags: [],
  cover: null,
  body: '',
})

describe('pickLatestPosts', () => {
  it('공개 글만 순서를 유지해 최대 개수까지 고른다', () => {
    const posts = ['a', 'b', 'c', 'd', 'e'].map(post)
    expect(pickLatestPosts(posts, new Set(['a', 'c', 'd', 'e']), 3).map((p) => p.slug)).toEqual(['a', 'c', 'd'])
  })

  it('공개 글이 적으면 있는 만큼만 돌려준다', () => {
    expect(pickLatestPosts([post('a'), post('b')], new Set(['b']), 3).map((p) => p.slug)).toEqual(['b'])
  })
})

describe('settle', () => {
  it('성공하면 값을 담는다', async () => {
    expect(await settle(Promise.resolve(1))).toEqual({ ok: true, value: 1 })
  })

  it('실패하면 ok false로 바꾼다', async () => {
    expect(await settle(Promise.reject(new Error('x')))).toEqual({ ok: false })
  })
})
