import { describe, expect, test } from 'vitest'
import {
  adjacentPosts,
  filterPosts,
  postDateLabel,
  readingMinutes,
  toCardPost,
  withPublishedDates,
} from './blog'
import { blogTabs, cardSpan, visibleCount } from './blog-tabs'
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

describe('읽는 시간', () => {
  test('빈 본문도 최소 1분이다', () => {
    expect(readingMinutes('')).toBe(1)
  })

  test('공백 제외 500자까지는 1분, 넘으면 올림한다', () => {
    expect(readingMinutes('가'.repeat(500))).toBe(1)
    expect(readingMinutes('가'.repeat(501))).toBe(2)
    expect(readingMinutes('가 '.repeat(500))).toBe(1)
  })

  test('코드블록과 이미지 문법은 세지 않는다', () => {
    const body = `${'가'.repeat(500)}\n\`\`\`ts\n${'x'.repeat(2000)}\n\`\`\`\n![그림](../assets/a/b.png)`
    expect(readingMinutes(body)).toBe(1)
  })
})

describe('게시 날짜 표시', () => {
  const today = '2026-03-10'

  test('같은 날은 오늘이다', () => {
    expect(postDateLabel('2026-03-10', today)).toBe('오늘')
  })

  test('3일 전까지는 N일 전이다', () => {
    expect(postDateLabel('2026-03-09', today)).toBe('1일 전')
    expect(postDateLabel('2026-03-07', today)).toBe('3일 전')
  })

  test('4일 전부터는 날짜 그대로다', () => {
    expect(postDateLabel('2026-03-06', today)).toBe('2026-03-06')
  })

  test('월과 연 경계도 날 수로 센다', () => {
    expect(postDateLabel('2026-02-28', '2026-03-02')).toBe('2일 전')
    expect(postDateLabel('2026-02-26', '2026-03-02')).toBe('2026-02-26')
    expect(postDateLabel('2025-12-31', '2026-01-02')).toBe('2일 전')
  })

  test('미래 날짜는 날짜 그대로다', () => {
    expect(postDateLabel('2026-03-11', today)).toBe('2026-03-11')
  })
})

describe('카드용 글', () => {
  test('본문은 빠지고 표시용 값이 채워진다', () => {
    const card = toCardPost(make('a', '2026-03-09', { body: '가'.repeat(501), tags: ['java'] }), true, '2026-03-10')

    expect(card).toEqual({
      slug: 'a',
      title: 'a',
      summary: '요약',
      tags: ['java'],
      cover: null,
      dateLabel: '1일 전',
      minutes: 2,
      draft: true,
    })
  })
})

describe('점진 렌더링 개수', () => {
  test('첫 화면은 13개이고 이후 9개씩 늘어난다', () => {
    expect([0, 1, 2].map(visibleCount)).toEqual([13, 22, 31])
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
