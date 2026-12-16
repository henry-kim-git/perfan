'use client'

import { useRouter } from 'next/navigation'

export function BackButton() {
  const router = useRouter()
  const goBack = () => {
    if (window.history.length > 1) {
      router.back()
    } else {
      router.push('/blog')
    }
  }
  return (
    <button
      type="button"
      onClick={goBack}
      className="group inline-flex items-center gap-2 self-start text-caption text-muted transition-colors hover:text-fg"
    >
      <span aria-hidden className="transition-transform duration-300 ease-soft group-hover:-translate-x-1 motion-reduce:transition-none">
        ←
      </span>
      뒤로
    </button>
  )
}
