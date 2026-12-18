import type { CSSProperties } from 'react'
import { buildTimeline, type TimelineBar, type TimelineTick } from '@/lib/about-timeline'
import type { Career, YearMonth } from '@/lib/content/about'
import { ScrollRow } from '../ui/scroll-row'

const LANE_HEIGHT_REM = 3
const BAR_HEIGHT_REM = 2.5
const AXIS_GAP_REM = 0.25
const CARD_GAP_REM = 2.5
const CARD_HEIGHT_REM = 15
const CARD_WIDTH_REM = 26
const MONTH_REM = 0.75

const TRACK_OFFSET =
  'pl-[calc(max(0px,(100vw_-_var(--container-wide))/2)_+_var(--spacing-gutter))] pr-gutter'
const FIT_CARD_PER_MONTH = 'touch:[--month:max(var(--month-base),calc(var(--card-width)/var(--shortest)))]'
const BAR_FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-point'
const CARD_REVEAL =
  'group-hover:opacity-100 group-focus-within:opacity-100 touch:opacity-100'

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

function CareerBar({ bar, cardTop }: { bar: TimelineBar; cardTop: number }) {
  const { career } = bar
  const cardId = `career-${bar.left}-${bar.lane}`
  return (
    <li
      className="group pointer-events-none absolute inset-y-0"
      style={{ left: months(bar.left), width: months(bar.width) }}
    >
      <button
        type="button"
        aria-describedby={cardId}
        className={`pointer-events-auto absolute inset-x-0 flex items-center overflow-hidden rounded-full bg-active px-4 text-left font-semibold whitespace-nowrap text-inverse transition-colors duration-300 group-hover:bg-ink motion-reduce:transition-none ${BAR_FOCUS}`}
        style={{ top: rem(bar.lane * LANE_HEIGHT_REM), height: rem(BAR_HEIGHT_REM) }}
      >
        <span className="truncate">{career.company}</span>
      </button>
      <div
        id={cardId}
        role="tooltip"
        className={`pointer-events-none absolute left-0 w-(--card-width) rounded-2xl border border-border bg-surface p-5 opacity-0 transition-opacity duration-300 motion-reduce:transition-none ${CARD_REVEAL}`}
        style={{ top: rem(cardTop) }}
      >
        <p className="text-caption text-muted tabular-nums">{career.period}</p>
        <p className="mt-1 font-semibold">{career.role}</p>
        <p className="mt-3 text-caption text-fg">{career.description}</p>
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
  const style = {
    '--month-base': rem(MONTH_REM),
    '--card-width': rem(CARD_WIDTH_REM),
    '--shortest': timeline.shortest,
  } as CSSProperties

  return (
    <div className={`relative mx-[calc(50%-50vw)] w-screen [--month:var(--month-base)] ${FIT_CARD_PER_MONTH}`} style={style}>
      <ScrollRow className={`relative min-w-full ${TRACK_OFFSET}`}>
        <div aria-hidden className="absolute inset-x-0 h-px bg-border" style={{ top: rem(axisTop) }} />
        <div
          className="relative"
          style={{
            height: rem(cardTop + CARD_HEIGHT_REM),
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
        </div>
      </ScrollRow>
    </div>
  )
}
