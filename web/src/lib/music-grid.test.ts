import { describe, expect, it } from 'vitest'
import { cardSpanClass } from './music-grid'

describe('cardSpanClass', () => {
  it('화면 폭마다 처음 두 행은 큰 카드다', () => {
    expect(cardSpanClass(0)).toBe('md:col-span-4 lg:col-span-5 xl:col-span-7 3xl:col-span-4')
    expect(cardSpanClass(5)).toContain('md:col-span-4')
    expect(cardSpanClass(6)).toContain('md:col-span-3')
    expect(cardSpanClass(7)).toContain('lg:col-span-5')
    expect(cardSpanClass(8)).toContain('lg:col-span-4')
    expect(cardSpanClass(9)).toContain('xl:col-span-7')
    expect(cardSpanClass(10)).toContain('xl:col-span-5')
    expect(cardSpanClass(11)).toContain('3xl:col-span-4')
    expect(cardSpanClass(12)).toBe('md:col-span-3 lg:col-span-4 xl:col-span-5 3xl:col-span-3')
  })
})
