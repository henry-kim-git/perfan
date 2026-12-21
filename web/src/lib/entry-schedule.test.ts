import { describe, expect, it } from 'vitest'
import { entryDelay } from './entry-schedule'

describe('entryDelay', () => {
  it('앞 패널이 없으면 바로 시작한다', () => {
    expect(entryDelay(null, 1000, 80)).toBe(0)
  })

  it('앞 패널 시작 뒤 간격이 아직 안 지났으면 남은 만큼만 기다린다', () => {
    expect(entryDelay(1000, 1030, 80)).toBe(50)
  })

  it('간격이 이미 지났으면 기다리지 않는다', () => {
    expect(entryDelay(1000, 1500, 80)).toBe(0)
  })
})
