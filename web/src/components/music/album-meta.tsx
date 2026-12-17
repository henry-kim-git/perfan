import Link from 'next/link'
import { isModifiedClick } from '@/lib/modified-click'
import { musicHref, type Review } from '@/lib/music'
import { Tag } from '../ui/tag'

export const TYPE_LABEL = { album: '앨범', track: '싱글' }

export type ReviewActions = { onArtistSelect: (artist: string) => void; onTagSelect: (tag: string) => void }

export function ArtistLink({ name, onSelect }: { name: string; onSelect: (artist: string) => void }) {
  return (
    <Link
      href={musicHref({ q: name })}
      scroll={false}
      onClick={(event) => {
        if (!isModifiedClick(event)) {
          event.preventDefault()
          onSelect(name)
        }
      }}
      className="relative z-10 line-clamp-1 w-fit text-caption font-medium text-muted hover:text-active hover:underline"
    >
      {name}
    </Link>
  )
}

export function ReviewTitle({ review, className }: { review: Review; className: string }) {
  return (
    <h2 className={`${className} leading-snug font-semibold`}>
      <Link href={`/music/reviews/${review.id}`} className="after:absolute after:inset-0">
        {review.target.title}
      </Link>
    </h2>
  )
}

export function ReleaseInfo({ review }: { review: Review }) {
  const year = review.target.releaseDate?.slice(0, 4)
  return (
    <p className="text-caption text-muted">
      {year && `${year} · `}
      {TYPE_LABEL[review.type]}
    </p>
  )
}

type ReviewTagsProps = { tags: string[]; onSelect: (tag: string) => void; className?: string }

export function ReviewTags({ tags, onSelect, className = 'flex-wrap' }: ReviewTagsProps) {
  if (tags.length === 0) {
    return null
  }
  return (
    <ul className={`pointer-events-none relative z-10 flex gap-1.5 ${className}`}>
      {tags.map((tag) => (
        <li key={tag} className="pointer-events-auto shrink-0">
          <Tag href={musicHref({ tag })} onSelect={() => onSelect(tag)}>
            #{tag}
          </Tag>
        </li>
      ))}
    </ul>
  )
}
