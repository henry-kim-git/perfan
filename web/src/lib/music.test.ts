import { describe, expect, it } from 'vitest'
import { musicHref, parseMusicFilter, starGlyphs } from './music'

describe('starGlyphs', () => {
  it('정수 별점은 채운 별만 그린다', () => {
    expect(starGlyphs(5)).toBe('★★★★★')
    expect(starGlyphs(1)).toBe('★')
  })

  it('0.5는 흰 별로 붙인다', () => {
    expect(starGlyphs(4.5)).toBe('★★★★☆')
    expect(starGlyphs(0.5)).toBe('☆')
  })
})

describe('parseMusicFilter', () => {
  it('유효한 값을 읽는다', () => {
    expect(parseMusicFilter({ type: 'track', tag: 'grammy-2027', page: '3' })).toEqual({
      type: 'track',
      tag: 'grammy-2027',
      page: 3,
    })
  })

  it('잘못된 type과 page는 무시한다', () => {
    for (const page of ['0', '-1', 'abc', '1.5', '', '99999999999']) {
      expect(parseMusicFilter({ type: 'artist', page })).toEqual({ type: null, tag: null, page: 1 })
    }
  })

  it('반복된 쿼리 값은 무시한다', () => {
    expect(parseMusicFilter({ type: ['album', 'track'], tag: ['a', 'b'] })).toEqual({
      type: null,
      tag: null,
      page: 1,
    })
  })
})

describe('musicHref', () => {
  it('기본값은 쿼리에서 뺀다', () => {
    expect(musicHref({})).toBe('/music')
    expect(musicHref({ type: null, tag: null, page: 1 })).toBe('/music')
  })

  it('선택한 값만 인코딩해 담는다', () => {
    expect(musicHref({ type: 'album', tag: 'a b', page: 2 })).toBe('/music?type=album&tag=a+b&page=2')
  })
})
