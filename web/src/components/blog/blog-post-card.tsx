import Link from 'next/link'
import type { CardPost } from '@/lib/content/blog'
import { cardSpan, tagHref } from '@/lib/content/blog-tabs'
import { DraftBadge } from '../ui/draft-badge'
import { RingIcon } from '../ui/ring-icon'
import { Tag } from '../ui/tag'
import { CoverImage } from './cover-image'

const SPAN_CLASS = { wide: 'lg:col-span-3', narrow: 'lg:col-span-2' }
const IMAGE_SIZES = '(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 640px'

type BlogPostCardProps = { post: CardPost; index: number; onTagSelect: (tag: string) => void }

export function BlogPostCard({ post, index, onTagSelect }: BlogPostCardProps) {
  return (
    <li className={SPAN_CLASS[cardSpan(index)]}>
      <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface transition duration-700 ease-soft hover:-translate-y-1.5 hover:shadow-2xl motion-reduce:transition-none motion-reduce:hover:translate-y-0">
        <CoverImage src={post.cover} sizes={IMAGE_SIZES} />
        <span className="absolute top-4 right-4 rounded-full shadow-md">
          <RingIcon glyph="→" />
        </span>
        <div className="z-[1] -mt-6 flex flex-1 flex-col gap-3 px-4 pb-4 sm:px-6 sm:pb-6">
          <h2 className="text-title font-semibold">
            <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0">
              {post.title}
            </Link>
          </h2>
          <p className="line-clamp-2 text-muted max-sm:hidden">{post.summary}</p>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-caption text-muted">
            <time>{post.dateLabel}</time>
            <span aria-hidden className="h-3 w-px bg-border" />
            <span>{post.minutes}분 읽기</span>
            {post.draft && <DraftBadge />}
          </p>
          {post.tags.length > 0 && (
            <ul className="pointer-events-none relative z-10 mt-auto flex flex-wrap gap-2 pt-1">
              {post.tags.map((tag) => (
                <li key={tag} className="pointer-events-auto">
                  <Tag href={tagHref(tag)} onSelect={() => onTagSelect(tag)}>
                    #{tag}
                  </Tag>
                </li>
              ))}
            </ul>
          )}
        </div>
      </article>
    </li>
  )
}
