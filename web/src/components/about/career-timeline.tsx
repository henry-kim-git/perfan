import { buildTimeline } from '@/lib/about-timeline'
import type { Career, YearMonth } from '@/lib/content/about'
import { CareerTimelineView } from './career-timeline-view'

type CareerTimelineProps = { careers: Career[]; today: YearMonth }

export function CareerTimeline({ careers, today }: CareerTimelineProps) {
  return <CareerTimelineView timeline={buildTimeline(careers, today)} />
}
