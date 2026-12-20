'use client'

import { useState } from 'react'
import type { Timeline, TimelineBar, TimelineTick } from '@/lib/about-timeline'
import type { Career } from '@/lib/content/about'
import { ScrollRow } from '../ui/scroll-row'

const FLAG_HEIGHT_REM = 2.25
const POLE_WIDTH_REM = 0.125
const FLAG_GAP_REM = 0.75
const POLE_HEIGHT_REM = FLAG_HEIGHT_REM + 1.5
const TICK_AREA_REM = 2

const VARIABLES = '[--track-start:max(var(--spacing-gutter),calc((100vw_-_65ch)/2))]'
const TRACK_PADDING = 'pl-(--track-start) pr-gutter'
const FADE_VARIABLES = '[--fade-start:var(--track-start)] [--fade-end:var(--spacing-gutter)]'
const TITLE_FADE =
  'xl:[mask-image:linear-gradient(to_right,transparent_calc(var(--track-start)_-_3rem),black_var(--track-start))]'
const FLAG_STYLE =
  'relative flex items-center overflow-hidden rounded-r-xl border border-l-0 border-ink pr-4 pl-3 text-left font-semibold whitespace-nowrap text-ink transition-colors duration-500 before:absolute before:inset-0 before:origin-left before:scale-x-0 before:bg-active-soft before:transition-transform before:duration-500 before:ease-out-expo group-data-[active]/bar:border-active group-data-[active]/bar:text-active group-data-[active]/bar:before:scale-x-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-active motion-reduce:transition-none motion-reduce:before:transition-none'
const CARD_STYLE = 'rounded-2xl border border-border bg-surface p-4'
const ACTIVE_TINT = 'bg-ink transition-colors duration-500 group-data-[active]/bar:bg-active motion-reduce:transition-none'

const rem = (value: number) => `${value}rem`

function YearTick({ tick }: { tick: TimelineTick }) {
  return (
    <li aria-hidden className="absolute flex flex-col items-start" style={{ left: rem(tick.left), top: rem(POLE_HEIGHT_REM) }}>
      <span className="h-2 w-px bg-muted" />
      <span className="pl-1 text-caption text-muted tabular-nums">{tick.year}</span>
    </li>
  )
}

function CareerDetail({ career, showCompany }: { career: Career; showCompany: boolean }) {
  return (
    <>
      {showCompany && <p className="font-semibold">{career.company}</p>}
      <p className="text-caption text-muted tabular-nums">{career.period}</p>
      <p className="mt-1 font-semibold">{career.role}</p>
      <p className="mt-3 text-caption text-fg">{career.description}</p>
    </>
  )
}

type CareerFlagProps = { bar: TimelineBar; active: boolean; onSelect: () => void }

function CareerFlag({ bar, active, onSelect }: CareerFlagProps) {
  return (
    <li
      data-active={active || undefined}
      className="group/bar pointer-events-none absolute inset-y-0"
      style={{ left: rem(bar.left), width: rem(bar.width) }}
    >
      <span aria-hidden className={`${ACTIVE_TINT} absolute top-0 left-0`} style={{ width: rem(POLE_WIDTH_REM), height: rem(POLE_HEIGHT_REM) }} />
      <span
        aria-hidden
        className={`${ACTIVE_TINT} absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full`}
        style={{ left: rem(POLE_WIDTH_REM / 2), top: rem(POLE_HEIGHT_REM) }}
      />
      <button
        type="button"
        aria-pressed={active}
        onClick={onSelect}
        className={`${FLAG_STYLE} pointer-events-auto absolute top-0`}
        style={{ left: rem(POLE_WIDTH_REM), width: rem(bar.width - POLE_WIDTH_REM - FLAG_GAP_REM), height: rem(FLAG_HEIGHT_REM) }}
      >
        <span className="relative truncate">{bar.career.company}</span>
      </button>
    </li>
  )
}

function ActiveCareerBox({ bars, active }: { bars: TimelineBar[]; active: number }) {
  return (
    <div aria-live="polite" className={`${CARD_STYLE} mt-4 grid`}>
      {bars.map((bar, index) => (
        <div
          key={`${bar.career.company}-${bar.career.period}`}
          aria-hidden={index !== active}
          className={`col-start-1 row-start-1 ${index === active ? '' : 'invisible'}`}
        >
          <CareerDetail career={bar.career} showCompany />
        </div>
      ))}
    </div>
  )
}

export function CareerTimelineView({ timeline }: { timeline: Timeline }) {
  const [active, setActive] = useState(0)
  const farthest = Math.max(...timeline.bars.map((bar) => bar.left))

  return (
    <>
      <div className={`relative mx-[calc(50%-50vw)] w-screen ${VARIABLES} ${TITLE_FADE}`}>
        <ScrollRow outerClassName={FADE_VARIABLES} className={`relative min-w-full ${TRACK_PADDING}`}>
          <div
            aria-hidden
            className="absolute right-0 left-(--track-start) h-0.5 -translate-y-1/2 bg-muted"
            style={{ top: rem(POLE_HEIGHT_REM) }}
          />
          <div
            className="relative"
            style={{
              height: rem(POLE_HEIGHT_REM + TICK_AREA_REM),
              width: `max(${rem(timeline.width)}, ${rem(farthest)})`,
            }}
          >
            <ol aria-label="연혁">
              {timeline.bars.map((bar, index) => (
                <CareerFlag
                  key={`${bar.career.company}-${bar.career.period}`}
                  bar={bar}
                  active={index === active}
                  onSelect={() => setActive(index)}
                />
              ))}
            </ol>
            <ul>
              {timeline.ticks.map((tick) => (
                <YearTick key={tick.year} tick={tick} />
              ))}
            </ul>
          </div>
        </ScrollRow>
      </div>
      <ActiveCareerBox bars={timeline.bars} active={active} />
    </>
  )
}
