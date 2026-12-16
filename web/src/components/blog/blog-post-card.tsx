import Image from 'next/image'
import Link from 'next/link'
import { cardSpan } from '@/lib/content/blog'
import { COVER_SIZE } from '@/lib/content/post-cover'
import type { Post } from '@/lib/content/posts'
import { DraftBadge } from '../ui/draft-badge'

const SPAN_CLASS = { wide: 'lg:col-span-3', narrow: 'lg:col-span-2' }
const IMAGE_SIZES = '(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 640px'

type BlogPostCardProps = { post: Post; index: number; draft: boolean }

export function BlogPostCard({ post, index, draft }: BlogPostCardProps) {
  return (
    <li className={SPAN_CLASS[cardSpan(index)]}>
      <Link href={`/blog/${post.slug}`} className="group flex flex-col gap-4">
        <div className="relative aspect-[1200/630] overflow-hidden rounded-xl bg-active-soft">
          {post.cover && (
            <Image
              src={post.cover}
              alt=""
              {...COVER_SIZE}
              sizes={IMAGE_SIZES}
              className="size-full object-cover transition-transform duration-500 ease-out-expo group-hover:scale-105"
            />
          )}
        </div>
        <div className="flex flex-col gap-2">
          <h2 className="text-title font-semibold">{post.title}</h2>
          <p className="line-clamp-2 text-muted">{post.summary}</p>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-caption text-muted">
            <time dateTime={post.date}>{post.date}</time>
            {post.tags.length > 0 && <span>{post.tags.map((tag) => `#${tag}`).join(' ')}</span>}
            {draft && <DraftBadge />}
          </p>
        </div>
      </Link>
    </li>
  )
}
