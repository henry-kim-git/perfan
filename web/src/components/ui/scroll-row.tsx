'use client'

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useDragScroll } from './use-drag-scroll'

const EDGE_TOLERANCE = 1
const FADE = 'pointer-events-none absolute inset-y-0 w-12 from-bg to-transparent'

type ScrollRowProps = { children: ReactNode; className?: string; fade?: boolean }

export function ScrollRow({ children, className = '', fade = true }: ScrollRowProps) {
  const scroller = useRef<HTMLDivElement>(null)
  const [edge, setEdge] = useState({ start: false, end: false })
  const dragHandlers = useDragScroll()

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
      <div ref={scroller} onScroll={measure} {...dragHandlers} className="scrollbar-none overflow-x-auto overflow-y-hidden select-none">
        <div className={`w-max ${className}`}>{children}</div>
      </div>
      {fade && edge.start && <div aria-hidden className={`${FADE} left-0 bg-linear-to-r`} />}
      {fade && edge.end && <div aria-hidden className={`${FADE} right-0 bg-linear-to-l`} />}
    </div>
  )
}
