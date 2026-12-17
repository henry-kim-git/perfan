'use client'

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'

export type SelectOption = { value: string; label: string }

type SelectProps = { label: string; value: string; options: SelectOption[]; onChange: (value: string) => void }

const OPEN_KEYS = ['ArrowDown', 'ArrowUp', 'Enter', ' ']

export function Select({ label, value, options, onChange }: SelectProps) {
  const id = useId()
  const list = useRef<HTMLUListElement>(null)
  const [active, setActive] = useState<number | null>(null)
  const open = active !== null
  const selected = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  )
  const optionId = (index: number) => `${id}-option-${index}`

  useEffect(() => {
    const box = list.current
    const item = active === null ? null : box?.children[active]
    if (!box || !(item instanceof HTMLElement)) {
      return
    }
    if (item.offsetTop < box.scrollTop) {
      box.scrollTop = item.offsetTop
    } else if (item.offsetTop + item.offsetHeight > box.scrollTop + box.clientHeight) {
      box.scrollTop = item.offsetTop + item.offsetHeight - box.clientHeight
    }
  }, [active])

  const choose = (index: number) => {
    setActive(null)
    if (options[index].value !== value) {
      onChange(options[index].value)
    }
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (active === null) {
      if (OPEN_KEYS.includes(event.key)) {
        event.preventDefault()
        setActive(selected)
      }
      return
    }
    const moves: Record<string, number> = {
      ArrowDown: Math.min(active + 1, options.length - 1),
      ArrowUp: Math.max(active - 1, 0),
      Home: 0,
      End: options.length - 1,
    }
    if (event.key in moves) {
      event.preventDefault()
      setActive(moves[event.key])
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      choose(active)
    } else if (event.key === 'Escape') {
      event.preventDefault()
      setActive(null)
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        role="combobox"
        aria-label={label}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={`${id}-list`}
        aria-activedescendant={active === null ? undefined : optionId(active)}
        onClick={(event) => {
          event.currentTarget.focus()
          setActive(open ? null : selected)
        }}
        onKeyDown={onKeyDown}
        onBlur={() => setActive(null)}
        className="flex h-10 items-center gap-2 rounded-full border border-border bg-surface px-4 text-caption focus-visible:border-active focus-visible:outline-none aria-expanded:border-active"
      >
        {options[selected]?.label}
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className={`size-4 fill-none stroke-muted stroke-2 transition-transform motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}
        >
          <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <ul
          ref={list}
          id={`${id}-list`}
          role="listbox"
          aria-label={label}
          onMouseDown={(event) => event.preventDefault()}
          className="absolute top-full left-0 z-40 mt-2 max-h-72 w-max min-w-full overflow-y-auto rounded-2xl border border-border bg-surface p-1 shadow-xl transition duration-200 motion-reduce:transition-none starting:-translate-y-1 starting:opacity-0"
        >
          {options.map((option, index) => (
            <li
              key={option.value}
              id={optionId(index)}
              role="option"
              aria-selected={index === selected}
              onClick={() => choose(index)}
              onMouseEnter={() => setActive(index)}
              className={`flex cursor-pointer items-center justify-between gap-4 rounded-xl px-3 py-2 text-caption ${
                index === active ? 'bg-active-soft' : ''
              } ${index === selected ? 'font-semibold text-active' : ''}`}
            >
              {option.label}
              <span aria-hidden className={index === selected ? '' : 'invisible'}>
                ✓
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
