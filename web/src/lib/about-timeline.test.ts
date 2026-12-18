import { describe, expect, test } from 'vitest'
import type { Career } from './content/about'
import { buildTimeline } from './about-timeline'

const TODAY = { year: 2026, month: 12 }

const career = (company: string, start: [number, number], end: [number, number] | null): Career => ({
  company,
  period: '',
  start: { year: start[0], month: start[1] },
  end: end && { year: end[0], month: end[1] },
  role: '프론트엔드',
  description: '',
})

const CURRENT = career('현재 회사', [2024, 9], null)
const PREVIOUS = career('이전 회사', [2023, 3], [2024, 4])

describe('연혁 타임라인', () => {
  test('현재 재직 중인 막대는 왼쪽 끝에서 시작하고 기간에 비례한 너비를 가진다', () => {
    const { bars, width } = buildTimeline([CURRENT], TODAY)

    expect(bars).toEqual([{ career: CURRENT, left: 0, width: 14 }])
    expect(width).toBe(14)
  })

  test('공백 기간이 있으면 막대 사이에 고정 간격만 남는다', () => {
    const { bars, width } = buildTimeline([CURRENT, PREVIOUS], TODAY)

    expect(bars).toEqual([
      { career: CURRENT, left: 0, width: 14 },
      { career: PREVIOUS, left: 15, width: 8 },
    ])
    expect(width).toBe(23)
  })

  test('기간이 겹치거나 이어지면 간격 없이 붙고 겹쳐도 한 줄에 놓인다', () => {
    const earlier = career('더 이전 회사', [2022, 11], [2023, 3])

    const { bars } = buildTimeline([earlier, PREVIOUS], TODAY)

    expect(bars.map((bar) => [bar.career.company, bar.left])).toEqual([
      ['이전 회사', 0],
      ['더 이전 회사', 8],
    ])
  })

  test('입력 순서와 상관없이 최근 이력이 먼저 온다', () => {
    const { bars } = buildTimeline([PREVIOUS, CURRENT], TODAY)

    expect(bars.map((bar) => bar.career.company)).toEqual(['현재 회사', '이전 회사'])
  })

  test('아주 짧은 기간은 최소 너비로, 아주 긴 기간은 최대 너비로 맞춘다', () => {
    const month = career('한 달', [2023, 3], [2023, 3])
    const school = career('학교', [2018, 9], [2022, 8])

    const { bars } = buildTimeline([month, school], TODAY)

    expect(bars.map((bar) => [bar.career.company, bar.width])).toEqual([
      ['한 달', 8],
      ['학교', 20],
    ])
  })

  test('연도 눈금은 막대 안과 공백 안에서 보간되어 올해부터 가장 이른 시작 연도까지 놓인다', () => {
    const { ticks } = buildTimeline([CURRENT, PREVIOUS], TODAY)

    expect(ticks.map((tick) => tick.year)).toEqual([2026, 2025, 2024, 2023])
    expect(ticks.map((tick) => tick.left)).toEqual([0, 6, 12, expect.closeTo(17.29, 2)])
  })

  test('올해 눈금은 연도 중간이어도 왼쪽 끝에 놓인다', () => {
    const { ticks } = buildTimeline([career('회사', [2026, 1], null)], { year: 2026, month: 5 })

    expect(ticks).toEqual([{ year: 2026, left: 0 }])
  })

  test('눈금이 서로 너무 가까우면 더 최근 연도만 남긴다', () => {
    const { ticks } = buildTimeline([career('짧은 회사', [2023, 12], [2024, 2])], TODAY)

    expect(ticks.map((tick) => tick.year)).toEqual([2026, 2023])
  })

  test('미래에 끝나는 기간은 오늘까지로 본다', () => {
    const { bars } = buildTimeline([career('회사', [2026, 10], [2027, 6])], TODAY)

    expect(bars[0]).toMatchObject({ left: 0, width: 8 })
  })
})
