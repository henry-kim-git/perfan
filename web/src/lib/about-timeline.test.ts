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
  test('현재 재직 중인 막대는 왼쪽 끝에서 시작하고 시작 달까지 포함해 길이를 센다', () => {
    const { bars } = buildTimeline([CURRENT], TODAY)

    expect(bars).toEqual([{ career: CURRENT, left: 0, width: 28, lane: 0 }])
  })

  test('과거 막대는 끝난 달만큼 오른쪽에 놓이고 공백 기간이 막대 사이 간격으로 남는다', () => {
    const { bars } = buildTimeline([CURRENT, PREVIOUS], TODAY)

    expect(bars).toEqual([
      { career: CURRENT, left: 0, width: 28, lane: 0 },
      { career: PREVIOUS, left: 32, width: 14, lane: 0 },
    ])
  })

  test('입력 순서와 상관없이 최근 이력이 먼저 온다', () => {
    const { bars } = buildTimeline([PREVIOUS, CURRENT], TODAY)

    expect(bars.map((bar) => bar.career.company)).toEqual(['현재 회사', '이전 회사'])
  })

  test('연도 눈금은 올해부터 가장 이른 시작 연도까지 왼쪽에서 오른쪽으로 놓인다', () => {
    const { ticks, months } = buildTimeline([CURRENT, PREVIOUS], TODAY)

    expect(ticks).toEqual([
      { year: 2026, left: 0 },
      { year: 2025, left: 12 },
      { year: 2024, left: 24 },
      { year: 2023, left: 36 },
    ])
    expect(months).toBe(48)
  })

  test('올해 눈금은 연도 중간이어도 왼쪽 끝에 놓인다', () => {
    const { ticks } = buildTimeline([career('회사', [2026, 1], null)], { year: 2026, month: 5 })

    expect(ticks).toEqual([{ year: 2026, left: 0 }])
  })

  test('기간이 겹치면 다른 줄에 놓이고 겹치지 않으면 같은 줄을 쓴다', () => {
    const overlapping = career('겹치는 회사', [2023, 6], [2024, 6])
    const earlier = career('더 이전 회사', [2020, 1], [2021, 12])

    const { bars, lanes } = buildTimeline([career('현재 회사', [2024, 1], null), overlapping, earlier], TODAY)

    expect(bars.map((bar) => [bar.career.company, bar.lane])).toEqual([
      ['현재 회사', 0],
      ['겹치는 회사', 1],
      ['더 이전 회사', 0],
    ])
    expect(lanes).toBe(2)
  })

  test('가장 짧은 근무 개월 수를 돌려준다', () => {
    const { shortest } = buildTimeline([CURRENT, PREVIOUS, career('짧은 회사', [2022, 1], [2022, 3])], TODAY)

    expect(shortest).toBe(3)
  })

  test('미래에 끝나는 기간은 오늘까지로 본다', () => {
    const { bars } = buildTimeline([career('회사', [2026, 10], [2027, 6])], TODAY)

    expect(bars[0]).toMatchObject({ left: 0, width: 3 })
  })
})
