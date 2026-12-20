const STORAGE_KEY = 'perfan-admin-session'
const CHANGE_EVENT = 'perfan-admin-session-change'

export function subscribeAdminSession(onChange: () => void) {
  window.addEventListener('storage', onChange)
  window.addEventListener(CHANGE_EVENT, onChange)
  return () => {
    window.removeEventListener('storage', onChange)
    window.removeEventListener(CHANGE_EVENT, onChange)
  }
}

export function readAdminSession() {
  return window.localStorage.getItem(STORAGE_KEY) === '1'
}

export function writeAdminSession(active: boolean) {
  if (active) {
    window.localStorage.setItem(STORAGE_KEY, '1')
  } else {
    window.localStorage.removeItem(STORAGE_KEY)
  }
  window.dispatchEvent(new Event(CHANGE_EVENT))
}
