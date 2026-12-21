import { describe, expect, test } from 'vitest'
import { resolveSiteOrigin } from './site-origin'

describe('resolveSiteOrigin', () => {
  test('SITE_URL이 있으면 그대로 쓴다', () => {
    expect(resolveSiteOrigin({ SITE_URL: 'https://perfan.dev', VERCEL_PROJECT_PRODUCTION_URL: 'perfan.vercel.app' })).toBe(
      'https://perfan.dev',
    )
  })

  test('SITE_URL이 없으면 Vercel 프로덕션 도메인에 https를 붙인다', () => {
    expect(resolveSiteOrigin({ VERCEL_PROJECT_PRODUCTION_URL: 'perfan.vercel.app' })).toBe('https://perfan.vercel.app')
  })

  test('둘 다 없으면 로컬 주소다', () => {
    expect(resolveSiteOrigin({})).toBe('http://localhost:3000')
  })

  test('빈 문자열은 없는 값으로 본다', () => {
    expect(resolveSiteOrigin({ SITE_URL: '', VERCEL_PROJECT_PRODUCTION_URL: '' })).toBe('http://localhost:3000')
  })
})
