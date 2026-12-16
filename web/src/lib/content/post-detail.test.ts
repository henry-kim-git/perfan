import { describe, expect, test } from 'vitest'
import { activeHeadingId, formatPostDate, readingProgress } from './post-detail'

describe('formatPostDate', () => {
  test('한 자리 월·일도 0 없이 표시한다', () => {
    expect(formatPostDate('2026-12-16')).toBe('2026년 12월 16일')
    expect(formatPostDate('2026-03-05')).toBe('2026년 3월 5일')
  })
})

describe('activeHeadingId', () => {
  const headings = [
    { id: 'a', top: 100 },
    { id: 'b', top: 500 },
    { id: 'c', top: 900 },
  ]

  test('기준선 위로 지나간 마지막 헤딩을 고른다', () => {
    expect(activeHeadingId(headings, 600)).toBe('b')
    expect(activeHeadingId(headings, 900)).toBe('c')
  })

  test('아직 첫 헤딩 전이면 첫 헤딩을 고른다', () => {
    expect(activeHeadingId(headings, 10)).toBe('a')
  })

  test('헤딩이 없으면 null이다', () => {
    expect(activeHeadingId([], 100)).toBeNull()
  })

  test('페이지 끝에 닿으면 기준선에 못 닿은 마지막 헤딩을 고른다', () => {
    expect(activeHeadingId(headings, 600, true)).toBe('c')
    expect(activeHeadingId([], 600, true)).toBeNull()
  })
})

describe('readingProgress', () => {
  const article = { articleTop: 1000, articleHeight: 3000, viewportHeight: 800 }

  test('글 시작 전은 0이다', () => {
    expect(readingProgress({ scrollY: 0, ...article })).toBe(0)
  })

  test('글 끝이 화면 바닥에 닿으면 1이고 그 뒤로도 1이다', () => {
    expect(readingProgress({ scrollY: 3200, ...article })).toBe(1)
    expect(readingProgress({ scrollY: 9000, ...article })).toBe(1)
  })

  test('중간은 비율이다', () => {
    expect(readingProgress({ scrollY: 2100, ...article })).toBeCloseTo(0.5)
  })

  test('글이 화면보다 짧으면 1이다', () => {
    expect(readingProgress({ scrollY: 0, articleTop: 0, articleHeight: 500, viewportHeight: 800 })).toBe(1)
  })
})
