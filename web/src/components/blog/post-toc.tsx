'use client'

import { useEffect, useState } from 'react'
import type { TocEntry } from '@/lib/content/render'
import { activeHeadingId } from '@/lib/content/post-detail'

const READING_LINE_OFFSET_PX = 140
const BOTTOM_TOLERANCE_PX = 4

export function PostToc({ toc }: { toc: TocEntry[] }) {
  const [activeId, setActiveId] = useState<string | null>(toc[0]?.id ?? null)

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const headings = toc.flatMap(({ id }) => {
        const element = document.getElementById(id)
        return element ? [{ id, top: element.getBoundingClientRect().top + window.scrollY }] : []
      })
      const atBottom =
        window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - BOTTOM_TOLERANCE_PX
      setActiveId(activeHeadingId(headings, window.scrollY + READING_LINE_OFFSET_PX, atBottom))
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
  }, [toc])

  return (
    <nav aria-label="목차" className="sticky top-[calc(var(--spacing-header)+2rem)] max-h-[calc(100dvh-var(--spacing-header)-4rem)] overflow-y-auto">
      <ul className="flex flex-col gap-2 border-l border-border text-caption">
        {toc.map((entry) => (
          <li key={entry.id} className={entry.depth === 3 ? 'pl-7' : 'pl-4'}>
            <a
              href={`#${entry.id}`}
              aria-current={entry.id === activeId ? 'location' : undefined}
              className="text-muted transition-colors hover:text-fg aria-[current=location]:font-semibold aria-[current=location]:text-prose-strong"
            >
              {entry.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
