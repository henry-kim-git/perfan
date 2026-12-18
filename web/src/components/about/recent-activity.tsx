import Link from 'next/link'
import type { ReactNode } from 'react'
import { loadBlog } from '@/lib/content/load-blog'
import type { Post } from '@/lib/content/posts'
import { pickLatestPosts, settle, type Settled } from '@/lib/home'
import { fetchLatestReviews, type Review } from '@/lib/music'
import { AlbumCover } from '../music/album-cover'
import { DraftBadge } from '../ui/draft-badge'
import { EmptyState, UnavailableState } from '../ui/state-panel'
import { ScoreBadge } from '../ui/score-badge'

const RECENT_SIZE = 3
const COVER_SIZES = '96px'
const MORE_LINK = 'w-fit text-caption font-semibold text-muted underline-offset-4 hover:text-active hover:underline'

function Column({ title, href, linkLabel, children }: { title: string; href: string; linkLabel: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-title font-semibold">{title}</h3>
      {children}
      <Link href={href} className={MORE_LINK}>
        {linkLabel} →
      </Link>
    </div>
  )
}

function whenReady<T>(result: Settled<T[]>, render: (items: T[]) => ReactNode) {
  if (!result.ok) {
    return <UnavailableState />
  }
  return result.value.length === 0 ? <EmptyState /> : render(result.value)
}

function PostRow({ post, draft }: { post: Post; draft: boolean }) {
  return (
    <li className="group relative flex flex-col gap-1 rounded-2xl border border-border bg-surface p-5 transition-transform duration-500 ease-soft hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <p className="flex items-center gap-3 text-caption text-muted">
        <time dateTime={post.date}>{post.date}</time>
        {draft && <DraftBadge />}
      </p>
      <h4 className="font-semibold">
        <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0">
          {post.title}
        </Link>
      </h4>
      <p className="line-clamp-2 text-caption text-muted">{post.summary}</p>
    </li>
  )
}

function ReviewRow({ review }: { review: Review }) {
  const { target } = review
  return (
    <li className="group relative flex items-center gap-4 rounded-2xl border border-border bg-surface p-3 transition-transform duration-500 ease-soft hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <AlbumCover url={target.coverUrl} sizes={COVER_SIZES} className="size-16 shrink-0 rounded-lg" />
      <div className="flex min-w-0 flex-1 flex-col">
        <h4 className="truncate font-semibold">
          <Link href={`/music/reviews/${review.id}`} className="after:absolute after:inset-0">
            {target.title}
          </Link>
        </h4>
        <p className="truncate text-caption text-muted">{target.artistName}</p>
      </div>
      <ScoreBadge rating={review.rating} />
    </li>
  )
}

export async function RecentActivity() {
  const [blog, reviews] = await Promise.all([
    settle(loadBlog().then(({ posts, readable, drafts }) => ({ posts: pickLatestPosts(posts, readable, RECENT_SIZE), drafts }))),
    settle(fetchLatestReviews(RECENT_SIZE)),
  ])
  const posts = blog.ok ? ({ ok: true, value: blog.value.posts } as const) : blog

  return (
    <div className="grid gap-10 md:grid-cols-2 md:gap-8">
      <Column title="최근 글" href="/blog" linkLabel="블로그 전체 보기">
        {whenReady(posts, (items) => (
          <ul className="flex flex-col gap-3">
            {items.map((post) => (
              <PostRow key={post.slug} post={post} draft={blog.ok && blog.value.drafts.has(post.slug)} />
            ))}
          </ul>
        ))}
      </Column>
      <Column title="최근 평론" href="/music" linkLabel="음악 전체 보기">
        {whenReady(reviews, (items) => (
          <ul className="flex flex-col gap-3">
            {items.map((review) => (
              <ReviewRow key={review.id} review={review} />
            ))}
          </ul>
        ))}
      </Column>
    </div>
  )
}
