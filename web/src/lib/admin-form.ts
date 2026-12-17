type ShortcutKeys = { key: string; ctrlKey: boolean; metaKey: boolean; isComposing: boolean }

export function isSubmitShortcut({ key, ctrlKey, metaKey, isComposing }: ShortcutKeys) {
  return key === 'Enter' && (ctrlKey || metaKey) && !isComposing
}

export function hasUnsavedChanges<T extends object>(initial: T, current: T) {
  return (Object.keys(current) as (keyof T)[]).some(
    (name) => JSON.stringify(initial[name]) !== JSON.stringify(current[name]),
  )
}
