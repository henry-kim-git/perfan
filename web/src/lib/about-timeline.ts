import { monthIndex, type Career, type YearMonth } from './content/about'

const MONTHS_PER_YEAR = 12
const MIN_BAR_MONTHS = 1

export type TimelineBar = { career: Career; left: number; width: number; lane: number }
export type TimelineTick = { year: number; left: number }
export type Timeline = { bars: TimelineBar[]; ticks: TimelineTick[]; months: number; lanes: number; shortest: number }

function toBar(career: Career, current: number): Omit<TimelineBar, 'lane'> {
  const end = Math.min(career.end ? monthIndex(career.end) : current, current)
  const start = Math.min(monthIndex(career.start), end)
  return { career, left: current - end, width: Math.max(end - start + 1, MIN_BAR_MONTHS) }
}

function assignLanes(bars: Omit<TimelineBar, 'lane'>[]): TimelineBar[] {
  const laneRightEdges: number[] = []
  return bars.map((bar) => {
    const free = laneRightEdges.findIndex((edge) => edge <= bar.left)
    const lane = free === -1 ? laneRightEdges.length : free
    laneRightEdges[lane] = bar.left + bar.width
    return { ...bar, lane }
  })
}

function toTicks(current: number, today: YearMonth, earliestYear: number): TimelineTick[] {
  return Array.from({ length: today.year - earliestYear + 1 }, (_, index) => {
    const year = today.year - index
    return { year, left: Math.max(current - (year * MONTHS_PER_YEAR + MONTHS_PER_YEAR), 0) }
  })
}

export function buildTimeline(careers: Career[], today: YearMonth): Timeline {
  const current = monthIndex(today)
  const bars = assignLanes(careers.map((career) => toBar(career, current)).sort((a, b) => a.left - b.left))
  const earliestYear = Math.min(...careers.map((career) => career.start.year), today.year)
  return {
    bars,
    ticks: toTicks(current, today, earliestYear),
    months: current - earliestYear * MONTHS_PER_YEAR,
    lanes: Math.max(...bars.map((bar) => bar.lane + 1), 1),
    shortest: Math.min(...bars.map((bar) => bar.width)),
  }
}
