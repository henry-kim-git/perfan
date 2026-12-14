import { describe, expect, test } from 'vitest'
import { toAdminRows } from './admin-rows'
import type { Post } from './posts'

const make = (slug: string, date: string): Post => ({
  slug,
  title: `${slug} 제목`,
  date,
  summary: '요약',
  tags: [],
  series: null,
  cover: null,
  body: '',
})

describe('관리자 글 목록', () => {
  test('DB에 행이 없는 글은 미노출이고 작성일을 보여준다', () => {
    expect(toAdminRows([make('new-post', '2026-01-02')], [])).toEqual([
      { slug: 'new-post', title: 'new-post 제목', visible: false, publishedDate: '2026-01-02' },
    ])
  })

  test('DB 상태를 합치고 게시일 최신순으로 정렬한다', () => {
    const rows = toAdminRows(
      [make('newer', '2026-03-01'), make('older', '2026-01-01')],
      [{ slug: 'older', visible: true, publishedAt: '2026-03-31T15:00:00Z' }],
    )

    expect(rows.map((row) => [row.slug, row.visible, row.publishedDate])).toEqual([
      ['older', true, '2026-04-01'],
      ['newer', false, '2026-03-01'],
    ])
  })

  test('본문 파일이 없는 DB 행은 목록에 넣지 않는다', () => {
    expect(toAdminRows([], [{ slug: 'removed', visible: true, publishedAt: null }])).toEqual([])
  })
})
