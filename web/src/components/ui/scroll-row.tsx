'use client'

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'

const EDGE_TOLERANCE = 1
const FADE = 'pointer-events-none absolute inset-y-0 w-12 from-bg to-transparent'

const FADE_VISIBILITY = { always: '', md: 'max-md:hidden' }

type ScrollRowProps = { children: ReactNode; className?: string; fadeFrom?: keyof typeof FADE_VISIBILITY }

export function ScrollRow({ children, className = '', fadeFrom = 'always' }: ScrollRowProps) {
  const scroller = useRef<HTMLDivElement>(null)
  const [edge, setEdge] = useState({ start: false, end: false })

  const measure = useCallback(() => {
    const element = scroller.current
    if (!element) {
      return
    }
    const maxScroll = element.scrollWidth - element.clientWidth
    setEdge({ start: element.scrollLeft > EDGE_TOLERANCE, end: element.scrollLeft < maxScroll - EDGE_TOLERANCE })
  }, [])

  useEffect(() => {
    const element = scroller.current
    if (!element) {
      return
    }
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    if (element.firstElementChild) {
      observer.observe(element.firstElementChild)
    }
    return () => observer.disconnect()
  }, [measure])

  return (
    <div className="relative min-w-0 flex-1">
      <div ref={scroller} onScroll={measure} className="scrollbar-none overflow-x-auto overflow-y-hidden">
        <div className={`w-max ${className}`}>{children}</div>
      </div>
      {edge.start && <div aria-hidden className={`${FADE} ${FADE_VISIBILITY[fadeFrom]} left-0 bg-linear-to-r`} />}
      {edge.end && <div aria-hidden className={`${FADE} ${FADE_VISIBILITY[fadeFrom]} right-0 bg-linear-to-l`} />}
    </div>
  )
}
