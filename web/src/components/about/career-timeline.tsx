import type { CSSProperties } from 'react'
import { buildTimeline, type TimelineBar, type TimelineTick } from '@/lib/about-timeline'
import type { Career, YearMonth } from '@/lib/content/about'
import { ScrollRow } from '../ui/scroll-row'

const LANE_HEIGHT_REM = 3
const BAR_HEIGHT_REM = 2.5
const AXIS_GAP_REM = 0.25
const CARD_GAP_REM = 2.5

const VARIABLES =
  '[--month:0.75rem] [--card-width:36rem] [--card-height:11.5rem] touch:[--card-width:18rem] touch:[--card-height:19rem] [--track-start:max(var(--spacing-gutter),calc((100vw_-_65ch)/2))]'
const TRACK_PADDING = 'pl-(--track-start) pr-gutter'
const TOUCH_MIN_WIDTH = 'touch:min-w-[calc(var(--count)*(var(--card-width)+0.75rem))]'
const BAR_STYLE =
  'relative flex items-center overflow-hidden rounded-full border border-ink px-4 text-left font-semibold whitespace-nowrap text-ink transition-colors duration-500 before:absolute before:inset-0 before:origin-left before:scale-x-0 before:bg-active-soft before:transition-transform before:duration-500 before:ease-out-expo hover:border-active hover:text-active hover:before:scale-x-100 focus-visible:border-active focus-visible:text-active focus-visible:before:scale-x-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-active motion-reduce:transition-none motion-reduce:before:transition-none'
const CARD_STYLE = 'w-(--card-width) rounded-2xl border border-border bg-surface p-4'
const HINT_HIDDEN = 'group-has-[button:hover]/timeline:opacity-0 group-has-[button:focus-visible]/timeline:opacity-0'

const rem = (value: number) => `${value}rem`
const months = (count: number) => `calc(var(--month) * ${count})`

function YearTick({ tick, top }: { tick: TimelineTick; top: number }) {
  return (
    <li aria-hidden className="absolute flex flex-col items-start" style={{ left: months(tick.left), top: rem(top) }}>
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

function CareerBar({ bar, cardTop }: { bar: TimelineBar; cardTop: number }) {
  const cardId = `career-${bar.left}-${bar.lane}`
  return (
    <li className="group/bar pointer-events-none absolute inset-y-0" style={{ left: months(bar.left), width: months(bar.width) }}>
      <button
        type="button"
        aria-describedby={cardId}
        className={`${BAR_STYLE} pointer-events-auto absolute inset-x-0`}
        style={{ top: rem(bar.lane * LANE_HEIGHT_REM), height: rem(BAR_HEIGHT_REM) }}
      >
        <span className="relative truncate">{bar.career.company}</span>
      </button>
      <div
        id={cardId}
        role="tooltip"
        className={`${CARD_STYLE} pointer-events-none absolute left-0 opacity-0 transition-opacity duration-300 group-hover/bar:opacity-100 group-focus-within/bar:opacity-100 motion-reduce:transition-none touch:hidden`}
        style={{ top: rem(cardTop) }}
      >
        <CareerDetail career={bar.career} showCompany={false} />
      </div>
    </li>
  )
}

type CareerTimelineProps = { careers: Career[]; today: YearMonth }

export function CareerTimeline({ careers, today }: CareerTimelineProps) {
  const timeline = buildTimeline(careers, today)
  const axisTop = timeline.lanes * LANE_HEIGHT_REM + AXIS_GAP_REM
  const cardTop = axisTop + CARD_GAP_REM
  const farthest = Math.max(...timeline.bars.map((bar) => bar.left))
  const style = { '--count': timeline.bars.length } as CSSProperties

  return (
    <div className={`group/timeline relative mx-[calc(50%-50vw)] w-screen ${VARIABLES}`} style={style}>
      <ScrollRow className={`relative min-w-full ${TRACK_PADDING}`}>
        <div aria-hidden className="absolute right-0 left-(--track-start) h-px bg-border" style={{ top: rem(axisTop) }} />
        <div
          className={`relative ${TOUCH_MIN_WIDTH}`}
          style={{
            height: `calc(${rem(cardTop)} + var(--card-height))`,
            width: `max(${months(timeline.months)}, calc(var(--month) * ${farthest} + var(--card-width)))`,
          }}
        >
          <ol aria-label="연혁">
            {timeline.bars.map((bar) => (
              <CareerBar key={`${bar.career.company}-${bar.career.period}`} bar={bar} cardTop={cardTop} />
            ))}
          </ol>
          <ul>
            {timeline.ticks.map((tick) => (
              <YearTick key={tick.year} tick={tick} top={axisTop} />
            ))}
          </ul>
          <p
            aria-hidden
            className={`absolute left-0 text-caption text-muted transition-opacity duration-300 motion-reduce:transition-none touch:hidden ${HINT_HIDDEN}`}
            style={{ top: rem(cardTop) }}
          >
            막대에 마우스를 올리면 자세한 이력이 보입니다.
          </p>
          <ul className="absolute left-0 hidden gap-3 touch:flex" style={{ top: rem(cardTop) }}>
            {timeline.bars.map((bar) => (
              <li key={`${bar.career.company}-${bar.career.period}`} className={CARD_STYLE}>
                <CareerDetail career={bar.career} showCompany />
              </li>
            ))}
          </ul>
        </div>
      </ScrollRow>
    </div>
  )
}
