import { starGlyphs } from '@/lib/music'

const POINTS_PER_RATING = 10

const SCORE_TONES = [
  { min: 90, tone: 'bg-score-top text-white' },
  { min: 70, tone: 'bg-score-high text-white' },
  { min: 50, tone: 'bg-score-mid text-ink' },
  { min: 30, tone: 'bg-score-low text-ink' },
  { min: 0, tone: 'bg-score-bottom text-white' },
]

const SIZES = {
  sm: 'h-11 min-w-11 px-1.5 text-title',
  fluid: 'h-8 min-w-8 px-1 text-body @min-[13rem]:h-11 @min-[13rem]:min-w-11 @min-[13rem]:px-1.5 @min-[13rem]:text-title',
  lg: 'size-20 text-heading 3xl:size-28',
}

type ScoreBadgeProps = { rating: number; stars: number; size?: keyof typeof SIZES }

export function ScoreBadge({ rating, stars, size = 'sm' }: ScoreBadgeProps) {
  const score = rating * POINTS_PER_RATING
  const tone = SCORE_TONES.find(({ min }) => score >= min)?.tone
  return (
    <div className="inline-flex flex-col items-center gap-1" role="img" aria-label={`10점 만점에 ${rating}점`}>
      <span className={`${SIZES[size]} ${tone} inline-flex items-center justify-center rounded-md font-bold tabular-nums`}>
        {score}
      </span>
      {size === 'lg' && <span className="text-caption text-muted">{starGlyphs(stars)}</span>}
    </div>
  )
}
