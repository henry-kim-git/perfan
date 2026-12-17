import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ScoreBadge } from './score-badge'

describe('ScoreBadge', () => {
  it('100점 만점 점수를 그대로 보여 주고 별은 그리지 않는다', () => {
    const markup = renderToStaticMarkup(createElement(ScoreBadge, { rating: 87, size: 'lg' }))
    expect(markup).toContain('aria-label="100점 만점에 87점"')
    expect(markup).toContain('>87<')
    expect(markup).not.toMatch(/[★☆]/)
  })

  it.each([
    [90, 'bg-score-top'],
    [89, 'bg-score-high'],
    [50, 'bg-score-mid'],
    [30, 'bg-score-low'],
    [0, 'bg-score-bottom'],
  ])('%i점은 %s 색을 쓴다', (rating, tone) => {
    expect(renderToStaticMarkup(createElement(ScoreBadge, { rating }))).toContain(tone)
  })
})
