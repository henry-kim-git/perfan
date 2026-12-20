import { describe, expect, it } from 'vitest'
import { formatDisplayDate, monthGrid, shiftDate, shiftMonth } from './calendar'

describe('monthGrid', () => {
  it('일요일부터 시작하는 6주 42칸을 만든다', () => {
    const grid = monthGrid(2026, 12)
    expect(grid).toHaveLength(42)
    expect(grid[0].date).toBe('2026-11-29')
    expect(grid[41].date).toBe('2027-01-09')
  })

  it('해당 월 날짜만 inMonth로 표시한다', () => {
    const grid = monthGrid(2026, 12)
    expect(grid.filter((day) => day.inMonth)).toHaveLength(31)
    expect(grid[0].inMonth).toBe(false)
    expect(grid.find((day) => day.date === '2026-12-01')?.inMonth).toBe(true)
  })

  it('윤년 2월은 29일까지 있다', () => {
    const days = monthGrid(2024, 2).filter((day) => day.inMonth)
    expect(days).toHaveLength(29)
    expect(days[28].date).toBe('2024-02-29')
  })

  it('1일이 일요일이면 첫 칸이 1일이다', () => {
    expect(monthGrid(2026, 2)[0].date).toBe('2026-02-01')
  })
})

describe('shiftMonth', () => {
  it('12월에서 다음 달은 다음 해 1월이다', () => {
    expect(shiftMonth(2026, 12, 1)).toEqual({ year: 2027, month: 1 })
  })

  it('1월에서 이전 달은 전년 12월이다', () => {
    expect(shiftMonth(2026, 1, -1)).toEqual({ year: 2025, month: 12 })
  })

  it('12개월 이동은 같은 달 다른 해다', () => {
    expect(shiftMonth(2026, 5, -12)).toEqual({ year: 2025, month: 5 })
  })
})

describe('shiftDate', () => {
  it('일 단위로 이동하고 월·연을 넘긴다', () => {
    expect(shiftDate('2026-12-31', 1)).toBe('2027-01-01')
    expect(shiftDate('2026-03-01', -1)).toBe('2026-02-28')
    expect(shiftDate('2026-12-20', 7)).toBe('2026-12-27')
  })

  it('월 단위 이동은 말일로 맞춘다', () => {
    expect(shiftDate('2026-01-31', 0, 1)).toBe('2026-02-28')
    expect(shiftDate('2026-03-15', 0, -1)).toBe('2026-02-15')
  })
})

describe('formatDisplayDate', () => {
  it('점으로 구분해 표시한다', () => {
    expect(formatDisplayDate('2026-12-20')).toBe('2026.12.20')
  })
})
