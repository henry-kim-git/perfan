import Link from 'next/link'
import type { CardPost } from '@/lib/content/blog'
import { cardSpan, tagHref } from '@/lib/content/blog-tabs'
import { DraftBadge } from '../ui/draft-badge'
import { Tag } from '../ui/tag'
import { CoverImage } from './cover-image'

const SPAN_CLASS = { wide: 'lg:col-span-3', narrow: 'lg:col-span-2' }
const IMAGE_SIZES = '(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 640px'
const ARROW_VISIBILITY =
  'opacity-100 [@media(hover:hover)]:-translate-x-2 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:translate-x-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-within:translate-x-0 [@media(hover:hover)]:group-focus-within:opacity-100'

type BlogPostCardProps = { post: CardPost; index: number; onTagSelect: (tag: string) => void }

export function BlogPostCard({ post, index, onTagSelect }: BlogPostCardProps) {
  return (
    <li className={SPAN_CLASS[cardSpan(index)]}>
      <article className="group relative flex h-full flex-col gap-5 rounded-2xl border border-border bg-surface p-4 transition duration-300 ease-out-expo hover:-translate-y-1 hover:shadow-xl motion-reduce:transition-none motion-reduce:hover:translate-y-0">
        <CoverImage src={post.cover} sizes={IMAGE_SIZES} />
        <span
          aria-hidden
          className={`absolute top-7 right-7 grid size-10 place-items-center rounded-full bg-white text-ink shadow-md transition duration-300 ease-out-expo motion-reduce:transition-none ${ARROW_VISIBILITY}`}
        >
          →
        </span>
        <div className="flex flex-1 flex-col gap-2 px-1">
          <h2 className="text-title font-semibold">
            <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0 after:rounded-2xl">
              {post.title}
            </Link>
          </h2>
          <p className="line-clamp-2 text-muted">{post.summary}</p>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-caption text-muted">
            <time>{post.dateLabel}</time>
            <span>{post.minutes}분</span>
            {post.draft && <DraftBadge />}
          </p>
        </div>
        {post.tags.length > 0 && (
          <ul className="relative z-10 flex flex-wrap gap-2 px-1">
            {post.tags.map((tag) => (
              <li key={tag}>
                <Tag href={tagHref(tag)} onSelect={() => onTagSelect(tag)}>
                  #{tag}
                </Tag>
              </li>
            ))}
          </ul>
        )}
      </article>
    </li>
  )
}
