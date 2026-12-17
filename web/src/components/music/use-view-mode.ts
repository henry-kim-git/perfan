import { useSyncExternalStore } from 'react'

export type ViewMode = 'grid' | 'list'

const STORAGE_KEY = 'music-view'
const CHANGE_EVENT = 'music-view-change'

let fallback: ViewMode = 'grid'

function read(): ViewMode {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'list' ? 'list' : 'grid'
  } catch {
    return fallback
  }
}

function write(mode: ViewMode) {
  fallback = mode
  try {
    window.localStorage.setItem(STORAGE_KEY, mode)
  } catch {
    fallback = mode
  }
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange)
  window.addEventListener('storage', onChange)
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange)
    window.removeEventListener('storage', onChange)
  }
}

export function useViewMode() {
  return [useSyncExternalStore(subscribe, read, () => 'grid' as const), write] as const
}
