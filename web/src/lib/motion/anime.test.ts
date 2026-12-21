import { describe, expect, it } from 'vitest'
import { loadAnime } from './anime'

describe('loadAnime', () => {
  it('animate·createTimeline·stagger를 함께 돌려준다', async () => {
    const anime = await loadAnime()
    expect(typeof anime.animate).toBe('function')
    expect(typeof anime.createTimeline).toBe('function')
    expect(typeof anime.stagger).toBe('function')
  })

  it('두 번째 호출은 같은 Promise를 재사용한다', () => {
    expect(loadAnime()).toBe(loadAnime())
  })
})
