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
    const observer = new IntersectionObserver(
      ([entry]) => setPassed({ path: pathname, past: entry.boundingClientRect.top < bar.offsetHeight }),
      { rootMargin: `-${bar.offsetHeight}px 0px 0px 0px`, threshold: [0, 1] },
    )
    observer.observe(target)
    return () => observer.disconnect()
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
