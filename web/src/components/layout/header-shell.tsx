'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { isBannerPage } from './nav-items'

type Passed = { path: string; past: boolean }

export function HeaderShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const header = useRef<HTMLElement>(null)
  const [passed, setPassed] = useState<Passed>({ path: '', past: false })
  const bannerPage = isBannerPage(pathname)
  const past = passed.path === pathname && passed.past

  useEffect(() => {
    const target = document.querySelector('[data-page-banner-title]')
    const bar = header.current
    if (!bannerPage || !target || !bar) return
    let frame = 0
    const measure = () => {
      frame = 0
      const next = target.getBoundingClientRect().top < bar.offsetHeight
      setPassed((current) => (current.path === pathname && current.past === next ? current : { path: pathname, past: next }))
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure)
    }
    measure()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [bannerPage, pathname])

  return (
    <header
      ref={header}
      data-clear={bannerPage && !past ? '' : undefined}
      className="site-header sticky top-0 z-40"
    >
      {children}
    </header>
  )
}
