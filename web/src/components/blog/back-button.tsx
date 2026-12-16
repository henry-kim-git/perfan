'use client'

import { useRouter } from 'next/navigation'
import { RingIcon } from '../ui/ring-icon'

export function BackButton() {
  const router = useRouter()
  const goBack = () => {
    if (document.referrer.startsWith(window.location.origin)) {
      router.back()
    } else {
      router.push('/blog')
    }
  }
  return (
    <button type="button" onClick={goBack} aria-label="뒤로" className="group cursor-pointer rounded-full">
      <RingIcon glyph="←" />
    </button>
  )
}
