import { afterEach, describe, expect, test, vi } from 'vitest'
import { fetchPostAccess, fetchVisibleSlugs } from './visibility'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

const stubVisible = (...slugs: string[]) =>
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json(slugs.map((slug) => ({ slug, publishedAt: null })))))

describe('노출 slug 조회', () => {
  test('노출 slug 집합을 준다', async () => {
    stubVisible('a-post')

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

describe('글 읽기 권한', () => {
  const slugs = ['shown-post', 'draft-post']

  test('운영에서는 노출 글만 읽을 수 있고 초안 표시는 없다', async () => {
    vi.stubEnv('NODE_ENV', 'production')
    stubVisible('shown-post')

    expect(await fetchPostAccess(slugs)).toMatchObject({ readable: new Set(['shown-post']), drafts: new Set() })
  })

  test('운영에서는 조회에 실패하면 예외를 던진다', async () => {
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('fetch failed')))

    await expect(fetchPostAccess(slugs)).rejects.toThrow('fetch failed')
  })

  test('개발에서는 모두 읽을 수 있고 미노출 글은 초안이다', async () => {
    vi.stubEnv('NODE_ENV', 'development')
    stubVisible('shown-post')

    expect(await fetchPostAccess(slugs)).toMatchObject({ readable: new Set(slugs), drafts: new Set(['draft-post']) })
  })

  test('개발에서는 API가 꺼져 있으면 전부 초안으로 보여준다', async () => {
    vi.stubEnv('NODE_ENV', 'development')
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('fetch failed')))

    expect(await fetchPostAccess(slugs)).toEqual({ readable: new Set(slugs), drafts: new Set(slugs), publishedAt: new Map() })
  })
})

describe('노출 글의 게시 시각', () => {
  test('slug별 게시 시각을 함께 준다', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json([{ slug: 'a-post', publishedAt: '2026-02-28T15:00:00Z' }])))

    expect((await fetchPostAccess(['a-post'])).publishedAt).toEqual(new Map([['a-post', '2026-02-28T15:00:00Z']]))
  })
})
