'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { NavLink } from './nav-link'
import { NAV_ITEMS } from './nav-items'

export function MobileMenu() {
  const pathname = usePathname()
  const [openedOn, setOpenedOn] = useState<string | null>(null)
  const open = openedOn === pathname
  const setOpen = (next: boolean) => setOpenedOn(next ? pathname : null)

  useEffect(() => {
    if (!open) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenedOn(null)
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])

  return (
    <div className="flex justify-end lg:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        className="text-caption font-medium tracking-wide uppercase"
      >
        Menu
      </button>
      <div
        id="mobile-menu"
        hidden={!open}
        className="fixed inset-0 z-50 flex flex-col bg-bg px-gutter pb-4 text-fg"
      >
        <div className="flex h-header shrink-0 items-center justify-end">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="text-caption font-medium tracking-wide uppercase"
          >
            Close
          </button>
        </div>
        <nav aria-label="주 메뉴" className="flex flex-1 flex-col justify-center gap-6">
          {NAV_ITEMS.map((item, index) => (
            <NavLink key={item.href} {...item} index={index} large onNavigate={() => setOpen(false)} />
          ))}
        </nav>
      </div>
    </div>
  )
}
