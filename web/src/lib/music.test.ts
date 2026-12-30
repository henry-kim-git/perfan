import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  appleMusicHref,
  coverSource,
  fetchAdminReleaseYears,
  fetchAdminReview,
  fetchAdminReviews,
  fetchAllReviewIds,
  fetchLatestReviews,
  fetchRelatedReviews,
  fetchReleaseYears,
  fetchReview,
  fetchReviewPage,
  fetchReviews,
  groupCredits,
  musicHref,
  parseMusicFilter,
  parsePage,
} from './music'

describe('groupCredits', () => {
  it('같은 역할의 이름을 처음 나온 순서대로 묶는다', () => {
    const credits = [
      { role: '작곡', name: 'A' },
      { role: '프로듀서', name: 'B' },
      { role: '작곡', name: 'C' },
    ]
    expect(groupCredits(credits)).toEqual([
      { role: '작곡', names: ['A', 'C'] },
      { role: '프로듀서', names: ['B'] },
    ])
    expect(groupCredits([])).toEqual([])
  })
})

describe('fetchRelatedReviews', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('평론의 추천 목록을 요청한다', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => [] })
    vi.stubGlobal('fetch', fetchMock)
    await expect(fetchRelatedReviews('7')).resolves.toEqual([])
    expect(String(fetchMock.mock.calls[0][0])).toMatch(/\/api\/music\/reviews\/7\/related$/)
  })

  it('id가 숫자가 아니거나 평론이 없으면 빈 목록이다', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: false, status: 404 })
    vi.stubGlobal('fetch', fetchMock)
    await expect(fetchRelatedReviews('abc')).resolves.toEqual([])
    expect(fetchMock).not.toHaveBeenCalled()
    await expect(fetchRelatedReviews('7')).resolves.toEqual([])
  })
})

describe('fetchLatestReviews', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('size만 지정해 첫 페이지를 요청한다', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ items: [] }) })
    vi.stubGlobal('fetch', fetchMock)
    await fetchLatestReviews(3)
    expect(String(fetchMock.mock.calls[0][0])).toMatch(/\/api\/music\/reviews\?page=0&size=3$/)
  })

  it('응답이 실패하면 던진다', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500 }))
    await expect(fetchLatestReviews(3)).rejects.toThrow('500')
  })
})

describe('parseMusicFilter', () => {
  const EMPTY = { type: null, tag: null, q: null, year: null, sort: 'recent' }

  it('유효한 값을 읽는다', () => {
    expect(
      parseMusicFilter({ type: 'track', tag: 'grammy-2027', q: '  ok computer ', year: '1997', sort: 'rating-desc' }),
    ).toEqual({ type: 'track', tag: 'grammy-2027', q: 'ok computer', year: 1997, sort: 'rating-desc' })
  })

  it('잘못된 값은 기본값으로 둔다', () => {
    for (const year of ['0', '1899', '2101', 'abc', '1997.5', '']) {
      expect(parseMusicFilter({ type: 'artist', year, sort: 'popular', q: '   ' })).toEqual(EMPTY)
    }
  })

  it('검색어는 100자까지만 쓴다', () => {
    expect(parseMusicFilter({ q: 'a'.repeat(120) }).q).toHaveLength(100)
  })

  it('반복된 쿼리 값은 무시한다', () => {
    expect(parseMusicFilter({ type: ['album', 'track'], tag: ['a', 'b'], q: ['a', 'b'] })).toEqual(EMPTY)
  })
})

describe('parsePage', () => {
  it('양의 정수만 읽고 나머지는 1이다', () => {
    expect(parsePage('3')).toBe(3)
    for (const page of ['0', '-1', 'abc', '1.5', '', '99999999999', ['2'], undefined]) {
      expect(parsePage(page)).toBe(1)
    }
  })
})

describe('musicHref', () => {
  it('기본값은 쿼리에서 뺀다', () => {
    expect(musicHref({})).toBe('/music')
    expect(musicHref({ type: null, tag: null, q: null, year: null, sort: 'recent' })).toBe('/music')
  })

  it('선택한 값만 인코딩해 담는다', () => {
    expect(musicHref({ type: 'album', tag: 'a b', q: '&', year: 2026, sort: 'title' })).toBe(
      '/music?type=album&tag=a+b&q=%26&year=2026&sort=title',
    )
  })

  it('경로를 바꿔도 같은 쿼리를 쓴다', () => {
    expect(musicHref({}, '/admin/music')).toBe('/admin/music')
    expect(musicHref({ q: 'a' }, '/admin/music')).toBe('/admin/music?q=a')
  })
})

describe('fetchReviewPage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('상대 경로로 조건과 0부터 시작하는 page, size를 보낸다', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ items: [] }) })
    vi.stubGlobal('fetch', fetchMock)
    await fetchReviewPage(parseMusicFilter({ type: 'album', sort: 'released' }), 2)
    expect(fetchMock.mock.calls[0][0]).toBe('/api/music/reviews?type=album&sort=released&page=2&size=24')
  })

  it('응답이 실패하면 던진다', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 503 }))
    await expect(fetchReviewPage(parseMusicFilter({}), 0)).rejects.toThrow('503')
  })
})

describe('coverSource', () => {
  it('iTunes 커버만 최적화한다', () => {
    const itunes = 'https://is1-ssl.mzstatic.com/image/a.jpg'
    expect(coverSource(itunes)).toEqual({ src: itunes, unoptimized: false })
    expect(coverSource('https://img.example/a.jpg')).toEqual({ src: 'https://img.example/a.jpg', unoptimized: true })
    expect(coverSource('https://mzstatic.com.example/a.jpg')?.unoptimized).toBe(true)
  })

  it('그릴 수 없는 주소는 비운다', () => {
    for (const url of [null, '', 'cover.jpg', 'javascript:alert(1)']) {
      expect(coverSource(url)).toBeNull()
    }
  })
})

describe('appleMusicHref', () => {
  it('평론 종류에 맞는 Apple Music 주소를 만든다', () => {
    expect(appleMusicHref('album', '200')).toBe('https://music.apple.com/us/album/200')
    expect(appleMusicHref('track', '300')).toBe('https://music.apple.com/us/song/300')
  })

  it('iTunes ID가 없으면 링크를 만들지 않는다', () => {
    expect(appleMusicHref('album', null)).toBeNull()
  })
})

describe('평론 조회 캐시', () => {
  afterEach(() => vi.unstubAllGlobals())

  const stubFetch = () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ items: [], totalPages: 1 }) })
    vi.stubGlobal('fetch', fetchMock)
    return fetchMock
  }
  const optionsOf = (fetchMock: ReturnType<typeof stubFetch>) => fetchMock.mock.calls.map(([, init]) => init)
  const cachedWith = (...tags: string[]) => ({ next: { tags: ['music-reviews', ...tags], revalidate: 300 } })
  const uncached = { cache: 'no-store' }

  it('필터 없는 공개 목록·연도·최근 평론은 캐시한다', async () => {
    const fetchMock = stubFetch()
    await fetchReviews(parseMusicFilter({}))
    await fetchReviews(parseMusicFilter({ sort: 'rating-desc' }), 0, 8)
    await fetchReleaseYears()
    await fetchLatestReviews(3)
    expect(optionsOf(fetchMock)).toEqual(Array(4).fill(cachedWith()))
  })

  it('상세와 관련 평론은 평론별 태그도 붙인다', async () => {
    const fetchMock = stubFetch()
    await fetchReview('7')
    await fetchRelatedReviews('7')
    expect(optionsOf(fetchMock)).toEqual(Array(2).fill(cachedWith('music-review-7')))
  })

  it('조건이 있는 목록과 sitemap 목록은 캐시하지 않는다', async () => {
    const fetchMock = stubFetch()
    for (const params of [{ q: 'a' }, { tag: 'b' }, { type: 'album' }, { year: '2000' }]) {
      await fetchReviews(parseMusicFilter(params))
    }
    await fetchReviews(parseMusicFilter({}), 1)
    await fetchAllReviewIds()
    expect(optionsOf(fetchMock)).toEqual(Array(6).fill(uncached))
  })

  it('관리자 조회는 캐시하지 않는다', async () => {
    const fetchMock = stubFetch()
    await fetchAdminReviews(parseMusicFilter({}), 0, 20)
    await fetchAdminReleaseYears()
    await fetchAdminReview('7')
    expect(optionsOf(fetchMock)).toEqual(Array(3).fill(uncached))
  })
})
