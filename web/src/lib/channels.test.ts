import { describe, expect, test } from 'vitest'
import { CHANNELS, channelForKey, showsSiteChrome } from './channels'

describe('channelForKey', () => {
  test('숫자키 1~3이 채널 순서대로 대응한다', () => {
    expect(channelForKey('1')).toBe(CHANNELS[0])
    expect(channelForKey('2')).toBe(CHANNELS[1])
    expect(channelForKey('3')).toBe(CHANNELS[2])
  })

  test('채널 수를 넘거나 숫자가 아닌 키는 null', () => {
    expect(channelForKey('0')).toBeNull()
    expect(channelForKey('4')).toBeNull()
    expect(channelForKey('a')).toBeNull()
    expect(channelForKey('Enter')).toBeNull()
  })
})

describe('showsSiteChrome', () => {
  test('랜딩에서는 nav·푸터를 숨긴다', () => {
    expect(showsSiteChrome('/')).toBe(false)
  })

  test('다른 경로에서는 보인다', () => {
    expect(showsSiteChrome('/blog')).toBe(true)
    expect(showsSiteChrome('/music/reviews/1')).toBe(true)
  })
})

describe('CHANNELS', () => {
  test('번호는 CH 01부터 순서대로이고 href는 서로 다르다', () => {
    expect(CHANNELS.map((channel) => channel.number)).toEqual(['01', '02', '03'])
    expect(new Set(CHANNELS.map((channel) => channel.href)).size).toBe(CHANNELS.length)
  })
})
