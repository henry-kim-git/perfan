'use client'

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'

const EDGE_TOLERANCE = 1
const FADE = 'pointer-events-none absolute inset-y-0 w-12 from-bg to-transparent'

export function ScrollRow({ children }: { children: ReactNode }) {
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
    <div className="relative -mx-gutter md:mx-0">
      <div
        ref={scroller}
        onScroll={measure}
        className="scrollbar-none overflow-x-auto overflow-y-hidden px-gutter shadow-[inset_0_-1px_0_var(--color-border)] md:px-0"
      >
        <div className="w-max">{children}</div>
      </div>
      {edge.start && <div aria-hidden className={`${FADE} left-0 bg-linear-to-r`} />}
      {edge.end && <div aria-hidden className={`${FADE} right-0 bg-linear-to-l`} />}
    </div>
  )
}
