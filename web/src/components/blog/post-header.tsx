import { tagHref } from '@/lib/content/blog-tabs'
import { formatPostDate } from '@/lib/content/post-detail'
import { DraftBadge } from '../ui/draft-badge'
import { Tag } from '../ui/tag'
import { BackButton } from '../ui/back-button'

type PostHeaderProps = {
  title: string
  date: string
  minutes: number
  tags: string[]
  draft: boolean
}

export function PostHeader({ title, date, minutes, tags, draft }: PostHeaderProps) {
  return (
    <header>
      <div className="prose-column flex flex-col gap-5 pt-20 pb-12 md:pt-24 md:pb-10">
        <div className="flex items-center gap-3">
          <BackButton fallbackHref="/blog" />
          {tags.length > 0 && (
            <>
              <span aria-hidden className="h-5 w-px shrink-0 bg-border" />
              <ul className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <li key={tag}>
                    <Tag href={tagHref(tag)}>#{tag}</Tag>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
        <h1 className="text-post-title font-bold text-prose-strong">{title}</h1>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-caption text-muted">
          <time dateTime={date}>{formatPostDate(date)}</time>
          <span aria-hidden className="h-3 w-px bg-border" />
          <span>{minutes}분 읽기</span>
          {draft && <DraftBadge />}
        </p>
      </div>
    </header>
  )
}
