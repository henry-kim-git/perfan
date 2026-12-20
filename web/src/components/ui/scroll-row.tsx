'use client'

import type { ReactNode } from 'react'
import { useDragScroll } from './use-drag-scroll'

const FADE = 'pointer-events-none absolute inset-y-0 from-bg to-transparent'
const FADE_BOTTOM_INSET = 'bottom-px'

type ScrollRowProps = { children: ReactNode; className?: string; outerClassName?: string; fade?: boolean }

export function ScrollRow({ children, className = '', outerClassName = '', fade = true }: ScrollRowProps) {
  const dragHandlers = useDragScroll()

  return (
    <div className={`relative min-w-0 flex-1 ${outerClassName}`}>
      <div {...dragHandlers} className="scrollbar-none overflow-x-auto overflow-y-hidden select-none">
        <div className={`w-max ${className}`}>{children}</div>
      </div>
      {fade && (
        <>
          <div aria-hidden className={`${FADE} ${FADE_BOTTOM_INSET} left-0 w-(--fade-start) bg-linear-to-r`} />
          <div aria-hidden className={`${FADE} ${FADE_BOTTOM_INSET} right-0 w-(--fade-end) bg-linear-to-l`} />
        </>
      )}
    </div>
  )
}
