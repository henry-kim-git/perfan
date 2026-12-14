import { expect, test } from 'vitest'
import { findContentProblems } from './check'

test('web/content의 글에 문제가 없다', async () => {
  expect(await findContentProblems()).toEqual([])
})
