import Image from 'next/image'
import Link from 'next/link'
import { formatPostDate } from '@/lib/content/post-detail'
import { appleMusicHref, coverSource, groupCredits, musicHref, type Review } from '@/lib/music'
import { BackButton } from '../ui/back-button'
import { ScoreBadge } from '../ui/score-badge'
import { Tag } from '../ui/tag'
import { AlbumCover } from './album-cover'
import { TYPE_LABEL } from './album-meta'

function CoverBackdrop({ url }: { url: string | null }) {
  const source = coverSource(url)
  if (!source) {
    return null
  }
  return (
    <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden opacity-30 mask-b-from-30%">
      <Image {...source} alt="" fill sizes="100vw" className="scale-110 object-cover blur-2xl" />
    </div>
  )
}

function ReviewDetails({ review }: { review: Review }) {
  const { releaseDate, albumTitle } = review.target
  const vibes = review.tags.length > 0 && (
    <ul className="flex flex-wrap justify-end gap-2">
      {review.tags.map((tag) => (
        <li key={tag}>
          <Tag href={musicHref({ tag })}>#{tag}</Tag>
        </li>
      ))}
    </ul>
  )
  const rows = [
    { label: '장르', value: review.genres.join(' · ') },
    { label: '바이브', value: vibes },
    ...groupCredits(review.credits).map(({ role, names }) => ({ label: role, value: names.join(', ') })),
    { label: '형식', value: TYPE_LABEL[review.type] },
    { label: '발매일', value: releaseDate && formatPostDate(releaseDate) },
    { label: '수록 앨범', value: review.type === 'track' ? albumTitle : null },
    { label: '들은 날', value: formatPostDate(review.listenedOn) },
  ]
  return (
    <section aria-labelledby="details-heading" className="flex flex-col gap-3 rounded-xl bg-surface p-5">
      <h2 id="details-heading" className="text-body font-semibold">
        Details
      </h2>
      <dl className="flex flex-col divide-y divide-border">
        {rows.map(
          ({ label, value }, index) =>
            value && (
              <div key={index} className="flex justify-between gap-4 py-2 text-caption">
                <dt className="max-w-[40%] shrink-0 text-muted wrap-anywhere">{label}</dt>
                <dd className="min-w-0 text-right font-medium wrap-anywhere">{value}</dd>
              </div>
            ),
        )}
      </dl>
    </section>
  )
}

export function ReviewDetail({ review }: { review: Review }) {
  const { title, artistName, coverUrl, itunesId, releaseDate } = review.target
  const listenHref = appleMusicHref(review.type, itunesId)
  return (
    <header className="relative isolate">
      <CoverBackdrop url={coverUrl} />
      <div className="mx-auto flex w-full max-w-content flex-col gap-8 px-gutter pt-20 pb-10 md:pt-24">
        <div className="flex">
          <BackButton fallbackHref="/music" />
        </div>
        <div className="flex flex-col gap-8 md:grid md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:items-start md:gap-12">
          <AlbumCover url={coverUrl} sizes="(max-width: 768px) 100vw, 512px" className="mx-auto w-full max-w-sm rounded-xl md:max-w-none" />
          <div className="flex min-w-0 flex-col gap-6">
            <div className="flex flex-col gap-2">
              <p className="text-caption text-muted">
                {releaseDate && `${releaseDate.slice(0, 4)} · `}
                {TYPE_LABEL[review.type]}
              </p>
              <h1 className="text-post-title font-bold wrap-anywhere text-prose-strong">{title}</h1>
              <Link href={musicHref({ q: artistName })} className="w-fit text-title font-medium text-muted hover:text-active hover:underline">
                {artistName}
              </Link>
            </div>
            <div className="w-fit">
              <ScoreBadge rating={review.rating} stars={review.stars} size="lg" />
            </div>
            {review.body && <p className="text-body whitespace-pre-line wrap-anywhere">{review.body}</p>}
            {listenHref && (
              <a
                href={listenHref}
                target="_blank"
                rel="noreferrer"
                className="w-fit rounded-full bg-active px-5 py-2 text-caption font-semibold text-inverse transition duration-200 hover:-translate-y-px motion-reduce:transition-none"
              >
                Apple Music에서 듣기 ↗
              </a>
            )}
            <ReviewDetails review={review} />
          </div>
        </div>
      </div>
    </header>
  )
}
