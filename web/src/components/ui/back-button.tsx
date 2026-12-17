'use client'

import { useRouter } from 'next/navigation'
import { RingIcon } from './ring-icon'

export function BackButton({ fallbackHref }: { fallbackHref: string }) {
  const router = useRouter()
  const goBack = () => {
    if (window.history.length > 1 && document.referrer.startsWith(window.location.origin)) {
      router.back()
    } else {
      router.push(fallbackHref)
    }
  }
  return (
    <button type="button" onClick={goBack} aria-label="뒤로" className="group cursor-pointer rounded-full">
      <RingIcon glyph="←" />
    </button>
  )
}
