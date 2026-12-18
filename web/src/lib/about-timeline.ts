import { monthIndex, type Career, type YearMonth } from './content/about'

const MONTHS_PER_YEAR = 12
const REM_PER_MONTH = 0.5
const MIN_BAR_REM = 8
const MAX_BAR_REM = 20
const GAP_REM = 1
const MIN_TICK_GAP_REM = 3.5

export type TimelineBar = { career: Career; left: number; width: number }
export type TimelineTick = { year: number; left: number }
export type Timeline = { bars: TimelineBar[]; ticks: TimelineTick[]; width: number }

type Span = { career: Career; start: number; end: number }
type Anchor = { time: number; x: number }

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

function toSpan(career: Career, current: number): Span {
  const end = Math.min(career.end ? monthIndex(career.end) : current, current)
  return { career, start: Math.min(monthIndex(career.start), end), end }
}

const newestFirst = (a: Span, b: Span) => b.end - a.end || b.start - a.start

function placeBars(spans: Span[]) {
  const bars: TimelineBar[] = []
  const anchors: Anchor[] = []
  let cursor = 0
  let previousStart = Infinity
  for (const span of spans) {
    const leftTime = Math.min(span.end + 1, previousStart)
    const rightTime = Math.min(span.start, leftTime)
    const hasGap = previousStart !== Infinity && previousStart > leftTime
    const left = cursor + (hasGap ? GAP_REM : 0)
    const width = clamp((span.end - span.start + 1) * REM_PER_MONTH, MIN_BAR_REM, MAX_BAR_REM)
    bars.push({ career: span.career, left, width })
    anchors.push({ time: leftTime, x: left }, { time: rightTime, x: left + width })
    cursor = left + width
    previousStart = rightTime
  }
  return { bars, anchors, width: cursor }
}

function positionAt(anchors: Anchor[], time: number) {
  const first = anchors[0]
  const last = anchors[anchors.length - 1]
  if (time >= first.time) {
    return first.x
  }
  if (time <= last.time) {
    return last.x
  }
  const index = anchors.findIndex((anchor, i) => anchor.time >= time && anchors[i + 1].time <= time)
  const from = anchors[index]
  const to = anchors[index + 1]
  const span = from.time - to.time
  return span === 0 ? from.x : from.x + ((from.time - time) / span) * (to.x - from.x)
}

function placeTicks(anchors: Anchor[], today: YearMonth, earliestYear: number) {
  const ticks: TimelineTick[] = []
  for (let year = today.year; year >= earliestYear; year--) {
    const left = positionAt(anchors, (year + 1) * MONTHS_PER_YEAR + 1)
    const previous = ticks[ticks.length - 1]
    if (!previous || left - previous.left >= MIN_TICK_GAP_REM) {
      ticks.push({ year, left })
    }
  }
  return ticks
}

export function buildTimeline(careers: Career[], today: YearMonth): Timeline {
  const spans = careers.map((career) => toSpan(career, monthIndex(today))).sort(newestFirst)
  const { bars, anchors, width } = placeBars(spans)
  const earliestYear = Math.min(...careers.map((career) => career.start.year), today.year)
  return { bars, ticks: placeTicks(anchors, today, earliestYear), width }
}
