import { describe, expect, test } from 'vitest'
import { archRadius, bannerTarget, clipFromRect, shouldIntercept } from './channel-transition'

const VIEWPORT = { width: 1000, height: 800 }

describe('archRadius', () => {
  test('세로로 긴 액자는 폭의 절반이 반경', () => {
    expect(archRadius({ top: 100, left: 50, right: 250, bottom: 700 })).toBe(100)
  })

  test('가로로 납작한 액자는 높이로 제한된다', () => {
    expect(archRadius({ top: 0, left: 0, right: 600, bottom: 150 })).toBe(150)
  })
})

describe('clipFromRect', () => {
  test('패널 rect를 뷰포트 기준 여백과 아치 반경으로 바꾼다', () => {
    const rect = { top: 100, left: 50, right: 450, bottom: 700 }
    expect(clipFromRect(rect, VIEWPORT)).toEqual({ top: 100, right: 550, bottom: 100, left: 50, radius: 200 })
  })

  test('뷰포트 전체를 덮는 rect는 여백 0', () => {
    const rect = { top: 0, left: 0, right: 1000, bottom: 800 }
    expect(clipFromRect(rect, VIEWPORT)).toMatchObject({ top: 0, right: 0, bottom: 0, left: 0 })
  })
})

describe('bannerTarget', () => {
  test('배너 rect를 정수 top·height로 바꾸고 화면 위로 나간 top은 0으로 자른다', () => {
    expect(bannerTarget({ top: 20.4, height: 333.6 })).toEqual({ top: 20, height: 334 })
    expect(bannerTarget({ top: -12, height: 300 })).toEqual({ top: 0, height: 300 })
  })
})

describe('shouldIntercept', () => {
  const click = { button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false }

  test('수정키 없는 왼쪽 클릭만 가로챈다', () => {
    expect(shouldIntercept(click)).toBe(true)
  })

  test('가운데 클릭과 수정키 클릭은 가로채지 않는다', () => {
    expect(shouldIntercept({ ...click, button: 1 })).toBe(false)
    expect(shouldIntercept({ ...click, metaKey: true })).toBe(false)
    expect(shouldIntercept({ ...click, ctrlKey: true })).toBe(false)
    expect(shouldIntercept({ ...click, shiftKey: true })).toBe(false)
    expect(shouldIntercept({ ...click, altKey: true })).toBe(false)
  })
})
