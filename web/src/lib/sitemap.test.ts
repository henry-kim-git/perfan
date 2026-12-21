import { describe, expect, test } from 'vitest'
import { buildSitemap } from './sitemap'

const ORIGIN = 'https://perfan.dev'

const post = (slug: string, date: string) => ({ slug, date })

describe('buildSitemap', () => {
  test('랜딩과 채널 세 개는 항상 들어간다', () => {
    const urls = buildSitemap(ORIGIN, { posts: [], drafts: new Set(), reviewIds: [] }).map((entry) => entry.url)

    expect(urls).toEqual([`${ORIGIN}/`, `${ORIGIN}/about`, `${ORIGIN}/blog`, `${ORIGIN}/music`])
  })

  test('글은 게시일을 수정일로 담은 절대 주소로 들어간다', () => {
    const entries = buildSitemap(ORIGIN, { posts: [post('hello', '2026-03-01')], drafts: new Set(), reviewIds: [] })

    expect(entries).toContainEqual({ url: `${ORIGIN}/blog/hello`, lastModified: '2026-03-01' })
  })

  test('미공개(draft) 글은 뺀다', () => {
    const entries = buildSitemap(ORIGIN, {
      posts: [post('public', '2026-03-01'), post('secret', '2026-03-02')],
      drafts: new Set(['secret']),
      reviewIds: [],
    })
    const urls = entries.map((entry) => entry.url)

    expect(urls).toContain(`${ORIGIN}/blog/public`)
    expect(urls).not.toContain(`${ORIGIN}/blog/secret`)
  })

  test('평론은 id별 상세 주소로 들어간다', () => {
    const urls = buildSitemap(ORIGIN, { posts: [], drafts: new Set(), reviewIds: [3, 12] }).map((entry) => entry.url)

    expect(urls).toContain(`${ORIGIN}/music/reviews/3`)
    expect(urls).toContain(`${ORIGIN}/music/reviews/12`)
  })
})
