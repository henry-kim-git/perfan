'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { usePathname } from 'next/navigation'
import { NavLink } from './nav-link'
import { NAV_ITEMS } from './nav-items'

const ITEM_STAGGER_MS = 60
const ITEM_START_MS = 120
const MENU_OPEN_ATTRIBUTE = 'data-menu-open'
const LINE = 'transition-[translate,rotate,scale,opacity] ease-soft [transform-box:fill-box] origin-center motion-reduce:transition-none'
const LINE_OFFSET = 6

type Timing = { duration: number[]; delay: number[] }

const TOP_BOTTOM_OPEN: Timing = { duration: [220, 320], delay: [0, 160] }
const TOP_BOTTOM_CLOSE: Timing = { duration: [260, 280], delay: [200, 0] }
const MIDDLE_OPEN: Timing = { duration: [200, 200], delay: [0, 0] }
const MIDDLE_CLOSE: Timing = { duration: [200, 200], delay: [320, 320] }

function timingStyle({ duration, delay }: Timing): CSSProperties {
  return {
    transitionDuration: duration.map((value) => `${value}ms`).join(', '),
    transitionDelay: delay.map((value) => `${value}ms`).join(', '),
  }
}

export function MobileMenu() {
  const pathname = usePathname()
  const [openedOn, setOpenedOn] = useState<string | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const open = openedOn === pathname
  const setOpen = (next: boolean) => setOpenedOn(next ? pathname : null)
  const edgeTiming = timingStyle(open ? TOP_BOTTOM_OPEN : TOP_BOTTOM_CLOSE)
  const middleTiming = timingStyle(open ? MIDDLE_OPEN : MIDDLE_CLOSE)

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
        className="relative -mr-2 grid size-10 place-items-center"
      >
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className="size-6 overflow-visible"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
        >
          <line
            x1="4"
            x2="20"
            y1={12 - LINE_OFFSET}
            y2={12 - LINE_OFFSET}
            className={`${LINE} ${open ? 'translate-y-[6px] rotate-45' : ''}`}
            style={{ ...edgeTiming, transitionProperty: 'translate, rotate' }}
          />
          <line
            x1="4"
            x2="20"
            y1="12"
            y2="12"
            className={`${LINE} ${open ? 'scale-x-0 opacity-0' : ''}`}
            style={{ ...middleTiming, transitionProperty: 'scale, opacity' }}
          />
          <line
            x1="4"
            x2="20"
            y1={12 + LINE_OFFSET}
            y2={12 + LINE_OFFSET}
            className={`${LINE} ${open ? '-translate-y-[6px] -rotate-45' : ''}`}
            style={{ ...edgeTiming, transitionProperty: 'translate, rotate' }}
          />
        </svg>
      </button>
      <nav
        id="mobile-menu"
        aria-label="주 메뉴"
        inert={!open}
        className={`nav-light fixed top-[calc(var(--spacing-header)+1px)] right-0 z-50 flex w-[min(15rem,72vw)] flex-col items-end gap-5 border-b border-l border-border bg-surface px-6 py-6 shadow-[-16px_8px_32px_-16px_rgb(0_0_0/0.3)] transition-[opacity,translate,visibility] duration-500 ease-soft motion-reduce:transition-none ${
          open ? 'visible translate-x-0 opacity-100' : 'invisible translate-x-full opacity-0'
        }`}
      >
        {NAV_ITEMS.map((item, index) => (
          <div
            key={item.href}
            style={{ transitionDelay: open ? `${ITEM_START_MS + index * ITEM_STAGGER_MS}ms` : '0ms' }}
            className={`transition-[opacity,translate] duration-500 ease-soft motion-reduce:transition-none ${
              open ? 'translate-x-0 opacity-100' : 'translate-x-4 opacity-0'
            }`}
          >
            <NavLink {...item} onNavigate={() => setOpen(false)} />
          </div>
        ))}
      </nav>
    </div>
  )
}
