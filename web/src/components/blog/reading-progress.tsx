'use client'

import { useEffect, useRef } from 'react'
import { POST_ARTICLE_ID, readingProgress } from '@/lib/content/post-detail'

export function ReadingProgress() {
  const bar = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const article = document.getElementById(POST_ARTICLE_ID)
      if (!article || !bar.current) return
      const rect = article.getBoundingClientRect()
      const progress = readingProgress({
        scrollY: window.scrollY,
        articleTop: rect.top + window.scrollY,
        articleHeight: rect.height,
        viewportHeight: window.innerHeight,
      })
      bar.current.style.transform = `scaleX(${progress})`
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-[calc(var(--spacing-header)+1px)] z-40 h-[3px] bg-border/60">
      <div ref={bar} style={{ transform: 'scaleX(0)' }} className="h-full origin-left bg-active" />
    </div>
  )
}
