'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { NavLink } from './nav-link'
import { NAV_ITEMS } from './nav-items'

const ITEM_STAGGER_MS = 45
const ITEM_START_MS = 70
const LABEL_LAYER = 'col-start-1 row-start-1 transition-opacity duration-200 motion-reduce:transition-none'

export function MobileMenu() {
  const pathname = usePathname()
  const [openedOn, setOpenedOn] = useState<string | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const open = openedOn === pathname
  const setOpen = (next: boolean) => setOpenedOn(next ? pathname : null)

  useEffect(() => {
    if (!open) return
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
        className="grid justify-items-end text-caption font-medium tracking-wide uppercase"
      >
        <span className={`${LABEL_LAYER} ${open ? 'opacity-0' : 'opacity-100'}`}>Menu</span>
        <span aria-hidden={!open} className={`${LABEL_LAYER} ${open ? 'opacity-100' : 'opacity-0'}`}>
          Close
        </span>
      </button>
      <nav
        id="mobile-menu"
        aria-label="주 메뉴"
        inert={!open}
        className={`nav-light fixed top-[calc(var(--spacing-header)-0.25rem)] right-0 z-50 flex flex-col items-end gap-5 pt-6 pr-gutter pb-20 pl-28 transition-[opacity,transform,visibility] duration-300 ease-out-expo before:absolute before:inset-0 before:-z-10 before:bg-[linear-gradient(to_left,var(--color-bg)_45%,transparent)] before:[mask-image:linear-gradient(to_bottom,black_55%,transparent)] motion-reduce:transition-none ${
          open ? 'visible translate-x-0 opacity-100' : 'invisible translate-x-6 opacity-0'
        }`}
      >
        {NAV_ITEMS.map((item, index) => (
          <div
            key={item.href}
            style={{ transitionDelay: open ? `${ITEM_START_MS + index * ITEM_STAGGER_MS}ms` : '0ms' }}
            className={`transition-[opacity,transform] duration-300 ease-out-expo motion-reduce:transition-none ${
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
