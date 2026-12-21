import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const AA_NORMAL_TEXT = 4.5
const THEME = readFileSync(join(process.cwd(), 'src/app/globals.css'), 'utf8')

function token(name: string) {
  const match = THEME.match(new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{6})`))
  if (!match) throw new Error(`색 토큰 --color-${name}을 찾지 못했다`)
  return match[1]
}

function channel(hex: string, start: number) {
  const value = parseInt(hex.slice(start, start + 2), 16) / 255
  return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
}

function luminance(hex: string) {
  return 0.2126 * channel(hex, 1) + 0.7152 * channel(hex, 3) + 0.0722 * channel(hex, 5)
}

function contrast(foreground: string, background: string) {
  const [light, dark] = [luminance(foreground), luminance(background)].sort((a, b) => b - a)
  return (light + 0.05) / (dark + 0.05)
}

const PAIRS: [string, string][] = [
  ['fg', 'bg'],
  ['fg', 'surface'],
  ['muted', 'bg'],
  ['muted', 'surface'],
  ['point', 'bg'],
  ['white', 'point'],
  ['active', 'bg'],
  ['inverse', 'active'],
  ['white', 'score-top'],
  ['white', 'score-high'],
  ['ink', 'score-mid'],
  ['ink', 'score-low'],
  ['white', 'score-bottom'],
  ['score-bottom', 'bg'],
]

describe('색 토큰 대비', () => {
  it.each(PAIRS)('%s 글자는 %s 바탕에서 AA(4.5:1)를 넘는다', (foreground, background) => {
    expect(contrast(token(foreground), token(background))).toBeGreaterThanOrEqual(AA_NORMAL_TEXT)
  })
})
