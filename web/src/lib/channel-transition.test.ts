import { describe, expect, test } from 'vitest'
import { insetFromRect, shouldIntercept } from './channel-transition'

const VIEWPORT = { width: 1000, height: 800 }

describe('insetFromRect', () => {
  test('패널 rect를 뷰포트 기준 inset과 모서리 반경으로 바꾼다', () => {
    const rect = { top: 100, left: 50, right: 450, bottom: 700 }
    expect(insetFromRect(rect, VIEWPORT, 16)).toBe('inset(100px 550px 100px 50px round 16px)')
  })

  test('뷰포트 전체를 덮는 rect는 inset 0', () => {
    const rect = { top: 0, left: 0, right: 1000, bottom: 800 }
    expect(insetFromRect(rect, VIEWPORT, 0)).toBe('inset(0px 0px 0px 0px round 0px)')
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
