import Link from 'next/link'
import type { CardPost } from '@/lib/content/blog'
import { cardSpan, tagHref } from '@/lib/content/blog-tabs'
import { DraftBadge } from '../ui/draft-badge'
import { Tag } from '../ui/tag'
import { CoverImage } from './cover-image'

const SPAN_CLASS = { wide: 'lg:col-span-3', narrow: 'lg:col-span-2' }
const IMAGE_SIZES = '(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 640px'
const HOVER_ONLY = '[@media(hover:hover)]'
const REVEALED = `${HOVER_ONLY}:group-hover:translate-x-0 ${HOVER_ONLY}:group-hover:opacity-100 ${HOVER_ONLY}:group-focus-within:translate-x-0 ${HOVER_ONLY}:group-focus-within:opacity-100`
const PILL_VISIBILITY = `opacity-100 ${HOVER_ONLY}:-translate-x-3 ${HOVER_ONLY}:opacity-0 ${REVEALED} ${HOVER_ONLY}:group-hover:w-[5.5rem] ${HOVER_ONLY}:group-focus-within:w-[5.5rem] ${HOVER_ONLY}:group-hover:[transition-delay:0ms,0ms,220ms] ${HOVER_ONLY}:group-focus-within:[transition-delay:0ms,0ms,220ms]`
const LABEL_VISIBILITY = `${HOVER_ONLY}:opacity-0 ${HOVER_ONLY}:group-hover:opacity-100 ${HOVER_ONLY}:group-focus-within:opacity-100 ${HOVER_ONLY}:group-hover:delay-[380ms] ${HOVER_ONLY}:group-focus-within:delay-[380ms]`
const ARROW_NUDGE = `${HOVER_ONLY}:group-hover:translate-x-0.5 ${HOVER_ONLY}:group-focus-within:translate-x-0.5`

type BlogPostCardProps = { post: CardPost; index: number; onTagSelect: (tag: string) => void }

export function BlogPostCard({ post, index, onTagSelect }: BlogPostCardProps) {
  return (
    <li className={SPAN_CLASS[cardSpan(index)]}>
      <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface transition duration-700 ease-soft hover:-translate-y-1.5 hover:shadow-2xl motion-reduce:transition-none motion-reduce:hover:translate-y-0">
        <CoverImage src={post.cover} sizes={IMAGE_SIZES} />
        <span
          aria-hidden
          className={`absolute top-4 right-4 flex h-10 w-10 items-center justify-end gap-2 overflow-hidden rounded-full bg-white px-3 text-ink shadow-md transition-[opacity,translate,width] duration-700 ease-soft motion-reduce:transition-none ${PILL_VISIBILITY}`}
        >
          <span
            className={`text-caption font-medium whitespace-nowrap transition-opacity duration-500 ease-soft motion-reduce:transition-none [@media(hover:none)]:hidden ${LABEL_VISIBILITY}`}
          >
            읽기
          </span>
          <span className={`transition-transform duration-500 ease-soft motion-reduce:transition-none ${ARROW_NUDGE}`}>→</span>
        </span>
        <div className="z-[1] -mt-10 flex flex-1 flex-col gap-3 px-6 pb-6">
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
