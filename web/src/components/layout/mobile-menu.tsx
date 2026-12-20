'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { NavLink } from './nav-link'
import { NAV_ITEMS } from './nav-items'

const ITEM_STAGGER_MS = 60
const ITEM_START_MS = 120
const MENU_OPEN_ATTRIBUTE = 'data-menu-open'
const BAR = 'absolute left-0 h-0.5 w-full rounded-full bg-current transition-[transform,opacity] duration-500 ease-soft motion-reduce:transition-none'

export function MobileMenu() {
  const pathname = usePathname()
  const [openedOn, setOpenedOn] = useState<string | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const open = openedOn === pathname
  const setOpen = (next: boolean) => setOpenedOn(next ? pathname : null)

  useEffect(() => {
    if (!open) return
    document.documentElement.setAttribute(MENU_OPEN_ATTRIBUTE, '')
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenedOn(null)
        button.current?.focus()
      }
    }
    const closeOnOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpenedOn(null)
    }
    window.addEventListener('keydown', closeOnEscape)
    document.addEventListener('pointerdown', closeOnOutside)
    return () => {
      document.documentElement.removeAttribute(MENU_OPEN_ATTRIBUTE)
      window.removeEventListener('keydown', closeOnEscape)
      document.removeEventListener('pointerdown', closeOnOutside)
    }
  }, [open])

  return (
    <div ref={root} className="flex justify-end lg:hidden">
      <button
        ref={button}
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? '메뉴 닫기' : '메뉴 열기'}
        className="relative -mr-2 size-10"
      >
        <span aria-hidden className="absolute top-1/2 left-1/2 block h-4 w-6 -translate-x-1/2 -translate-y-1/2">
          <span className={`${BAR} top-0 ${open ? 'translate-y-[7px] rotate-45' : ''}`} />
          <span className={`${BAR} top-[7px] ${open ? 'scale-x-0 opacity-0' : ''}`} />
          <span className={`${BAR} bottom-0 ${open ? '-translate-y-[7px] -rotate-45' : ''}`} />
        </span>
      </button>
      <nav
        id="mobile-menu"
        aria-label="주 메뉴"
        inert={!open}
        className={`nav-light fixed top-[calc(var(--spacing-header)-0.25rem)] right-gutter z-50 flex min-w-44 origin-top-right flex-col items-end gap-5 rounded-2xl border border-border bg-surface px-6 py-5 shadow-xl transition-[opacity,transform,visibility] duration-500 ease-soft motion-reduce:transition-none ${
          open ? 'visible translate-y-0 scale-100 opacity-100' : 'invisible -translate-y-2 scale-[0.97] opacity-0'
        }`}
      >
        {NAV_ITEMS.map((item, index) => (
          <div
            key={item.href}
            style={{ transitionDelay: open ? `${ITEM_START_MS + index * ITEM_STAGGER_MS}ms` : '0ms' }}
            className={`transition-[opacity,transform] duration-500 ease-soft motion-reduce:transition-none ${
              open ? 'translate-y-0 opacity-100' : 'translate-y-1.5 opacity-0'
            }`}
          >
            <NavLink {...item} onNavigate={() => setOpen(false)} />
          </div>
        ))}
      </nav>
    </div>
  )
}
