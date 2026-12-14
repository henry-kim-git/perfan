import { afterEach, describe, expect, test, vi } from 'vitest'
import { fetchVisibleSlugs } from './visibility'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('노출 slug 조회', () => {
  test('노출 slug 집합을 준다', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json([{ slug: 'a-post', publishedAt: null }])))

    expect(await fetchVisibleSlugs()).toEqual(new Set(['a-post']))
  })

  test('서버 오류면 예외를 던진다', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 500 })))

    await expect(fetchVisibleSlugs()).rejects.toThrow('500')
  })

  test('네트워크 오류면 예외를 던진다', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('fetch failed')))

    await expect(fetchVisibleSlugs()).rejects.toThrow('fetch failed')
  })
})
