import { describe, expect, it } from 'vitest'
import { hasUnsavedChanges, isSubmitShortcut } from './admin-form'

const keys = (over: Partial<Parameters<typeof isSubmitShortcut>[0]>) => ({
  key: 'Enter',
  ctrlKey: false,
  metaKey: false,
  isComposing: false,
  ...over,
})

describe('isSubmitShortcut', () => {
  it('accepts Ctrl+Enter and Meta+Enter', () => {
    expect(isSubmitShortcut(keys({ ctrlKey: true }))).toBe(true)
    expect(isSubmitShortcut(keys({ metaKey: true }))).toBe(true)
  })

  it('rejects Enter alone and other keys', () => {
    expect(isSubmitShortcut(keys({}))).toBe(false)
    expect(isSubmitShortcut(keys({ key: 'a', ctrlKey: true }))).toBe(false)
  })

  it('rejects while an IME is composing', () => {
    expect(isSubmitShortcut(keys({ ctrlKey: true, isComposing: true }))).toBe(false)
  })
})

describe('hasUnsavedChanges', () => {
  const initial = { rating: '80', body: '', tags: ['night', 'warm'] }

  it('is false for equal values', () => {
    expect(hasUnsavedChanges(initial, { ...initial, tags: [...initial.tags] })).toBe(false)
  })

  it('is true when a text field changes', () => {
    expect(hasUnsavedChanges(initial, { ...initial, body: '좋다' })).toBe(true)
  })

  it('is true when a list gains an item or is reordered', () => {
    expect(hasUnsavedChanges(initial, { ...initial, tags: ['night', 'warm', 'soft'] })).toBe(true)
    expect(hasUnsavedChanges(initial, { ...initial, tags: ['warm', 'night'] })).toBe(true)
  })
})
