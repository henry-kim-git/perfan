'use client'

import { useId, useState, type KeyboardEvent } from 'react'
import { formatDisplayDate, monthGrid, shiftDate } from '@/lib/calendar'

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']
const DAYS_PER_WEEK = 7
const MONTHS_PER_YEAR = 12

type DatePickerProps = { value: string; onChange: (value: string) => void; label: string; min: string; disabled?: boolean }

const todayIso = () => {
  const now = new Date()
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

function NavButton({ label, onClick, children }: { label: string; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      tabIndex={-1}
      onClick={onClick}
      className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-active-soft hover:text-active"
    >
      {children}
    </button>
  )
}

export function DatePicker({ value, onChange, label, min, disabled = false }: DatePickerProps) {
  const id = useId()
  const [cursor, setCursor] = useState<string | null>(null)
  const [today, setToday] = useState(value)
  const open = cursor !== null
  const [year, month] = (cursor ?? value).split('-').map(Number)
  const dayId = (date: string) => `${id}-day-${date}`

  const openCalendar = () => {
    setToday(todayIso())
    setCursor(value)
  }

  const choose = (date: string) => {
    if (date < min) {
      return
    }
    setCursor(null)
    if (date !== value) {
      onChange(date)
    }
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (cursor === null) {
      if (['ArrowDown', 'Enter', ' '].includes(event.key)) {
        event.preventDefault()
        openCalendar()
      }
      return
    }
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [-DAYS_PER_WEEK, 0],
      ArrowDown: [DAYS_PER_WEEK, 0],
      PageUp: [0, event.shiftKey ? -MONTHS_PER_YEAR : -1],
      PageDown: [0, event.shiftKey ? MONTHS_PER_YEAR : 1],
    }
    if (event.key in moves) {
      event.preventDefault()
      const [days, months] = moves[event.key]
      setCursor(shiftDate(cursor, days, months))
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      choose(cursor)
    } else if (event.key === 'Escape') {
      event.preventDefault()
      setCursor(null)
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        aria-label={`${label}: ${formatDisplayDate(value)}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={`${id}-calendar`}
        aria-activedescendant={cursor ? dayId(cursor) : undefined}
        disabled={disabled}
        onClick={(event) => {
          event.currentTarget.focus()
          if (open) {
            setCursor(null)
          } else {
            openCalendar()
          }
        }}
        onKeyDown={onKeyDown}
        onBlur={() => setCursor(null)}
        className="flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-border bg-white px-3 text-body tabular-nums transition-colors hover:border-active focus-visible:border-active focus-visible:outline-none aria-expanded:border-active disabled:opacity-40"
      >
        {formatDisplayDate(value)}
        <svg aria-hidden viewBox="0 0 24 24" className="size-4 fill-none stroke-muted stroke-2">
          <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
          <path d="M3.5 10h17M8 3v4M16 3v4" strokeLinecap="round" />
        </svg>
      </button>
      {cursor !== null && (
        <div
          id={`${id}-calendar`}
          role="dialog"
          aria-label={`${label} 달력`}
          onMouseDown={(event) => event.preventDefault()}
          className="absolute top-full right-0 z-40 mt-2 w-72 rounded-2xl border border-border bg-surface p-3 shadow-xl transition duration-200 motion-reduce:transition-none starting:-translate-y-1 starting:opacity-0"
        >
          <div className="mb-2 flex items-center justify-between">
            <NavButton label="이전 달" onClick={() => setCursor(shiftDate(cursor, 0, -1))}>
              ‹
            </NavButton>
            <p aria-live="polite" className="font-semibold tabular-nums">
              {year}년 {month}월
            </p>
            <NavButton label="다음 달" onClick={() => setCursor(shiftDate(cursor, 0, 1))}>
              ›
            </NavButton>
          </div>
          <div role="grid" aria-label={`${year}년 ${month}월`} className="grid grid-cols-7 gap-y-1 text-center">
            {WEEKDAYS.map((weekday) => (
              <span key={weekday} className="py-1 text-caption text-muted">
                {weekday}
              </span>
            ))}
            {monthGrid(year, month).map(({ date, day, inMonth }) => {
              const selected = date === value
              const focused = date === cursor
              return (
                <button
                  key={date}
                  id={dayId(date)}
                  type="button"
                  role="gridcell"
                  tabIndex={-1}
                  aria-selected={selected}
                  aria-current={date === today ? 'date' : undefined}
                  disabled={date < min}
                  onClick={() => choose(date)}
                  className={`mx-auto flex size-9 cursor-pointer items-center justify-center rounded-full text-body tabular-nums transition-colors disabled:pointer-events-none disabled:opacity-30 ${
                    selected ? 'bg-active font-semibold text-inverse' : inMonth ? 'hover:bg-active-soft' : 'text-muted hover:bg-active-soft'
                  } ${focused && !selected ? 'bg-active-soft' : ''} ${date === today && !selected ? 'border border-active text-active' : ''}`}
                >
                  {day}
                </button>
              )
            })}
          </div>
          <button
            type="button"
            tabIndex={-1}
            onClick={() => choose(today)}
            className="mt-2 w-full cursor-pointer rounded-lg py-1.5 text-caption font-medium text-active transition-colors hover:bg-active-soft"
          >
            오늘
          </button>
        </div>
      )}
    </div>
  )
}
