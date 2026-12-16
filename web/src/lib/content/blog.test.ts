import { describe, expect, test } from 'vitest'
import { adjacentPosts, blogTabs, cardSpan, filterPosts, withPublishedDates } from './blog'
import type { Post } from './posts'

const make = (slug: string, date: string, extra: Partial<Post> = {}): Post => ({
  slug,
  title: slug,
  date,
  summary: '요약',
  tags: [],
  cover: null,
  body: '',
  ...extra,
})

const posts = [
  make('newest', '2026-03-01', { tags: ['java'] }),
  make('hidden', '2026-02-15', { tags: ['java'] }),
  make('middle', '2026-02-01', { tags: ['react'] }),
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
})

describe('블로그 탭', () => {
  const tags = ['react', 'ai', 'react', 'java']

  test('전체가 맨 앞이고 태그는 중복 없이 가나다순이다', () => {
    expect(blogTabs(tags, null).map((tab) => tab.label)).toEqual(['전체', 'ai', 'java', 'react'])
  })

  test('태그를 고르지 않으면 전체만 활성이다', () => {
    expect(blogTabs(tags, null).filter((tab) => tab.active).map((tab) => tab.label)).toEqual(['전체'])
  })

  test('고른 태그만 활성이다', () => {
    expect(blogTabs(tags, 'java').filter((tab) => tab.active).map((tab) => tab.label)).toEqual(['java'])
  })

  test('없는 태그면 활성 탭이 없다', () => {
    expect(blogTabs(tags, 'go').some((tab) => tab.active)).toBe(false)
  })

  test('링크는 전체는 /blog, 태그는 쿼리다', () => {
    expect(blogTabs(['a b'], null).map((tab) => tab.href)).toEqual(['/blog', '/blog?tag=a+b'])
  })
})

describe('카드 칸 수', () => {
  test('앞 4개는 넓은 칸, 이후는 좁은 칸이다', () => {
    expect([0, 3, 4, 10].map(cardSpan)).toEqual(['wide', 'wide', 'narrow', 'narrow'])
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
