import { describe, expect, test } from 'vitest'
import { archRadius, bannerTarget, clipFromRect, isScrollKey, radiusFromClip, shouldIntercept } from './channel-transition'

const VIEWPORT = { width: 1000, height: 800 }

describe('archRadius', () => {
  test('세로로 긴 액자는 폭의 절반이 반경', () => {
    expect(archRadius({ top: 100, left: 50, right: 250, bottom: 700 })).toBe(100)
  })

  test('가로로 납작한 액자는 높이로 제한된다', () => {
    expect(archRadius({ top: 0, left: 0, right: 600, bottom: 150 })).toBe(150)
  })
})

describe('radiusFromClip', () => {
  test('computed clip-path의 첫 round 값을 읽는다', () => {
    expect(radiusFromClip('inset(0px round 120px 120px 0px 0px)', 50)).toBe(120)
    expect(radiusFromClip('inset(0px round 37.5px 37.5px 0px 0px)', 50)).toBe(37.5)
    expect(radiusFromClip('inset(0px round 0px)', 50)).toBe(0)
  })

  test('round가 없거나 none이면 fallback', () => {
    expect(radiusFromClip('inset(0px)', 50)).toBe(50)
    expect(radiusFromClip('none', 50)).toBe(50)
  })
})

describe('clipFromRect', () => {
  test('패널 rect를 뷰포트 기준 여백과 넘겨받은 반경으로 바꾼다', () => {
    const rect = { top: 100, left: 50, right: 450, bottom: 700 }
    expect(clipFromRect(rect, VIEWPORT, 200)).toEqual({ top: 100, right: 550, bottom: 100, left: 50, radius: 200 })
  })

  test('뷰포트 전체를 덮는 rect는 여백 0', () => {
    const rect = { top: 0, left: 0, right: 1000, bottom: 800 }
    expect(clipFromRect(rect, VIEWPORT, 0)).toMatchObject({ top: 0, right: 0, bottom: 0, left: 0 })
  })
})

describe('isScrollKey', () => {
  test('스크롤을 일으키는 키만 true', () => {
    expect(isScrollKey(' ')).toBe(true)
    expect(isScrollKey('PageDown')).toBe(true)
    expect(isScrollKey('a')).toBe(false)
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
