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
  sm: 'h-11 min-w-11 rounded-md px-1.5 text-title',
  corner: 'h-11 min-w-11 rounded-tr-xl rounded-bl-lg px-1.5 text-title',
  fluid: 'h-[clamp(1.75rem,18cqw,3rem)] min-w-[clamp(1.75rem,18cqw,3rem)] rounded-bl-lg px-1 text-[clamp(0.8125rem,9cqw,1.5rem)]',
  lg: 'h-20 min-w-20 rounded-md px-3 text-heading 3xl:h-28 3xl:min-w-28',
}

type ScoreBadgeProps = { rating: number; stars: number; size?: keyof typeof SIZES }

export function ScoreBadge({ rating, stars, size = 'sm' }: ScoreBadgeProps) {
  const score = rating * POINTS_PER_RATING
  const tone = SCORE_TONES.find(({ min }) => score >= min)?.tone
  return (
    <div className="inline-flex flex-col items-center gap-1" role="img" aria-label={`10점 만점에 ${rating}점`}>
      <span className={`${SIZES[size]} ${tone} inline-flex items-center justify-center font-bold tabular-nums`}>
        {score}
      </span>
      {size === 'lg' && <span className="text-caption text-muted">{starGlyphs(stars)}</span>}
    </div>
  )
}
