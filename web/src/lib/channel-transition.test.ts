import { describe, expect, test } from 'vitest'
import {
  archRadius,
  bannerTarget,
  clipFromRect,
  expandedRing,
  frameRadius,
  isScrollKey,
  radiusFromClip,
  scaleFromTransform,
  shouldIntercept,
} from './channel-transition'

const CONTAINER = { top: 0, left: 0, right: 1000, bottom: 800 }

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

  test('round 없는 inset은 직각이라 0', () => {
    expect(radiusFromClip('inset(0px)', 50)).toBe(0)
  })

  test('inset이 아니면 fallback', () => {
    expect(radiusFromClip('none', 50)).toBe(50)
    expect(radiusFromClip('', 50)).toBe(50)
  })
})

describe('scaleFromTransform', () => {
  test('computed matrix의 가로 배율을 읽는다', () => {
    expect(scaleFromTransform('matrix(1.05, 0, 0, 1.05, 0, 0)')).toBe(1.05)
    expect(scaleFromTransform('matrix3d(1.2, 0, 0, 0, 0, 1.2, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1)')).toBe(1.2)
  })

  test('transform이 없으면 배율 1', () => {
    expect(scaleFromTransform('none')).toBe(1)
    expect(scaleFromTransform('')).toBe(1)
  })
})

describe('clipFromRect', () => {
  test('패널 rect를 컨테이너 기준 여백과 넘겨받은 반경으로 바꾼다', () => {
    const rect = { top: 100, left: 50, right: 450, bottom: 700 }
    expect(clipFromRect(rect, CONTAINER, 200)).toEqual({ top: 100, right: 550, bottom: 100, left: 50, radius: 200 })
  })

  test('컨테이너 전체를 덮는 rect는 여백 0', () => {
    expect(clipFromRect(CONTAINER, CONTAINER, 0)).toMatchObject({ top: 0, right: 0, bottom: 0, left: 0 })
  })

  test('스크롤바를 뺀 컨테이너 기준으로 오른쪽 여백을 잰다', () => {
    const rect = { top: 100, left: 50, right: 450, bottom: 700 }
    const container = { top: 0, left: 0, right: 994, bottom: 800 }
    expect(clipFromRect(rect, container, 10)).toEqual({ top: 100, right: 544, bottom: 100, left: 50, radius: 10 })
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
  test('배너 rect를 컨테이너 기준 top·height·left·right로 바꾼다', () => {
    expect(bannerTarget({ top: 20, left: 0, right: 1000, bottom: 354 }, CONTAINER)).toEqual({ top: 20, height: 334, left: 0, right: 0 })
  })

  test('소수 픽셀 배너도 반올림하지 않고 그대로 따라간다', () => {
    expect(bannerTarget({ top: 61, left: -3, right: 1003, bottom: 682.5 }, CONTAINER)).toEqual({ top: 61, height: 621.5, left: -3, right: -3 })
  })

  test('화면 위로 나간 top은 0으로 자른다', () => {
    expect(bannerTarget({ top: -12, left: 0, right: 1000, bottom: 288 }, CONTAINER)).toMatchObject({ top: 0, height: 300 })
  })

  test('컨테이너보다 넓은 배너는 left·right가 음수', () => {
    expect(bannerTarget({ top: 61, left: -3, right: 1003, bottom: 600 }, CONTAINER)).toEqual({ top: 61, height: 539, left: -3, right: -3 })
  })
})

describe('frameRadius', () => {
  const wide = { top: 0, left: 0, right: 600, bottom: 150 }

  test('가로 배치는 아치 반경 그대로', () => {
    expect(frameRadius({ top: 100, left: 50, right: 250, bottom: 700 }, false)).toBe(100)
    expect(frameRadius(wide, false)).toBe(150)
  })

  test('세로로 쌓인 가로형 액자는 높이의 16%만 둥글게', () => {
    expect(frameRadius(wide, true)).toBe(24)
  })

  test('쌓인 액자도 아치 반경보다 커지지 않는다', () => {
    expect(frameRadius({ top: 0, left: 0, right: 40, bottom: 300 }, true)).toBe(20)
  })
})

describe('expandedRing', () => {
  const frame = { top: 100, left: 50, right: 450, bottom: 500 }

  test('창을 덮으려면 더 많이 커져야 하는 쪽 배율로 두께를 키운다', () => {
    expect(expandedRing(frame, { top: 0, left: 0, right: 1600, bottom: 800 }, 10)).toBe(40)
    expect(expandedRing(frame, { top: 0, left: 0, right: 800, bottom: 1600 }, 10)).toBe(40)
  })

  test('프레임이 창과 같으면 두께 그대로', () => {
    expect(expandedRing(frame, frame, 12)).toBe(12)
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
