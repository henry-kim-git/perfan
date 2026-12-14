import { describe, expect, test } from 'vitest'
import { adjacentPosts, filterPosts, withPublishedDates } from './blog'
import type { Post } from './posts'

const make = (slug: string, date: string, extra: Partial<Post> = {}): Post => ({
  slug,
  title: slug,
  date,
  summary: '요약',
  tags: [],
  series: null,
  cover: null,
  body: '',
  ...extra,
})

const posts = [
  make('newest', '2026-03-01', { tags: ['java'], series: '스프링' }),
  make('hidden', '2026-02-15', { tags: ['java'] }),
  make('middle', '2026-02-01', { tags: ['react'], series: '스프링' }),
  make('oldest', '2026-01-01', { tags: ['java', 'react'] }),
]
const visible = new Set(['newest', 'middle', 'oldest'])

describe('블로그 글 거르기', () => {
  test('노출 목록에 없는 글은 뺀다', () => {
    expect(filterPosts(posts, visible).map((p) => p.slug)).toEqual(['newest', 'middle', 'oldest'])
  })

  test('태그로 거른다', () => {
    expect(filterPosts(posts, visible, { tag: 'react' }).map((p) => p.slug)).toEqual(['middle', 'oldest'])
  })

  test('시리즈로 거른다', () => {
    expect(filterPosts(posts, visible, { series: '스프링' }).map((p) => p.slug)).toEqual(['newest', 'middle'])
  })

  test('태그와 시리즈를 함께 거른다', () => {
    expect(filterPosts(posts, visible, { tag: 'java', series: '스프링' }).map((p) => p.slug)).toEqual(['newest'])
  })
})

describe('이전/다음 글', () => {
  const shown = filterPosts(posts, visible)

  test('가운데 글은 더 새 글과 더 오래된 글을 모두 가진다', () => {
    const { newer, older } = adjacentPosts(shown, 'middle')
    expect(newer?.slug).toBe('newest')
    expect(older?.slug).toBe('oldest')
  })

  test('처음과 끝은 한쪽이 null이다', () => {
    expect(adjacentPosts(shown, 'newest').newer).toBeNull()
    expect(adjacentPosts(shown, 'oldest').older).toBeNull()
  })

  test('미노출 글은 건너뛴다', () => {
    expect(adjacentPosts(shown, 'newest').older?.slug).toBe('middle')
  })
})

describe('게시일 적용', () => {
  test('게시 시각이 있으면 서울 날짜로 바꾸고 다시 정렬한다', () => {
    const dated = withPublishedDates(posts, new Map([['oldest', '2026-03-31T15:00:00Z']]))

    expect(dated.map((p) => [p.slug, p.date])).toEqual([
      ['oldest', '2026-04-01'],
      ['newest', '2026-03-01'],
      ['hidden', '2026-02-15'],
      ['middle', '2026-02-01'],
    ])
  })

  test('게시 시각이 없으면 작성일을 그대로 쓴다', () => {
    expect(withPublishedDates(posts, new Map([['newest', null]]))).toEqual(posts)
  })
})
