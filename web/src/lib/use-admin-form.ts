import { useEffect, type KeyboardEvent } from 'react'
import { isSubmitShortcut } from './admin-form'
import { isModifiedClick } from './modified-click'

const LEAVE_MESSAGE = '저장하지 않은 변경 사항이 있습니다. 페이지를 벗어날까요?'

export function useUnsavedChangesWarning(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return

    function warnBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault()
    }

    function confirmLinkClick(event: MouseEvent) {
      const link = event.target instanceof Element ? event.target.closest('a[href]') : null
      if (!link || link.getAttribute('target') === '_blank' || isModifiedClick(event)) return
      if (!window.confirm(LEAVE_MESSAGE)) {
        event.preventDefault()
        event.stopPropagation()
      }
    }

    window.addEventListener('beforeunload', warnBeforeUnload)
    window.addEventListener('click', confirmLinkClick, true)
    return () => {
      window.removeEventListener('beforeunload', warnBeforeUnload)
      window.removeEventListener('click', confirmLinkClick, true)
    }
  }, [dirty])
}

export function submitByShortcut(formId: string) {
  return (event: KeyboardEvent) => {
    const { form } = event.target as HTMLInputElement
    const shortcut = isSubmitShortcut({
      key: event.key,
      ctrlKey: event.ctrlKey,
      metaKey: event.metaKey,
      isComposing: event.nativeEvent.isComposing,
    })
    if (shortcut && form?.id === formId) {
      event.preventDefault()
      form.requestSubmit()
    }
  }
}
