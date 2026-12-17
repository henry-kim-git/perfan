import { starGlyphs } from '@/lib/music'

const POINTS_PER_RATING = 10
const HIGH_SCORE = 70
const MID_SCORE = 50

type ScoreBadgeProps = { rating: number; stars: number; size?: 'sm' | 'lg' }

function toneOf(score: number) {
  if (score >= HIGH_SCORE) return 'bg-score-high'
  if (score >= MID_SCORE) return 'bg-score-mid'
  return 'bg-score-low'
}

export function ScoreBadge({ rating, stars, size = 'sm' }: ScoreBadgeProps) {
  const score = rating * POINTS_PER_RATING
  const dimension = size === 'lg' ? 'size-20 text-heading 3xl:size-28' : 'h-11 min-w-11 px-1.5 text-title'
  return (
    <div className="inline-flex flex-col items-center gap-1" role="img" aria-label={`10점 만점에 ${rating}점`}>
      <span
        className={`${dimension} ${toneOf(score)} inline-flex items-center justify-center rounded-md font-bold text-white tabular-nums`}
      >
        {score}
      </span>
      {size === 'lg' && <span className="text-caption text-muted">{starGlyphs(stars)}</span>}
    </div>
  )
}
