import Link from 'next/link'
import type { ReactNode } from 'react'
import { loadBlog } from '@/lib/content/load-blog'
import type { Post } from '@/lib/content/posts'
import { pickLatestPosts, settle, type Settled } from '@/lib/home'
import { fetchLatestReviews } from '@/lib/music'
import { DraftBadge } from '../ui/draft-badge'
import { MoreLink } from '../ui/more-link'
import { EmptyState, UnavailableState } from '../ui/state-panel'
import { RecentReviewRow } from './recent-review-row'

const RECENT_SIZE = 3

function Column({ title, href, linkLabel, children }: { title: string; href: string; linkLabel: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="text-title font-semibold">{title}</h3>
        <MoreLink href={href}>{linkLabel}</MoreLink>
      </div>
      {children}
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
    <li className="group relative flex flex-col gap-1 rounded-2xl border border-border bg-surface p-5 transition-shadow duration-500 hover:shadow-md motion-reduce:transition-none">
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

export async function RecentActivity() {
  const [blog, reviews] = await Promise.all([
    settle(loadBlog().then(({ posts, readable, drafts }) => ({ posts: pickLatestPosts(posts, readable, RECENT_SIZE), drafts }))),
    settle(fetchLatestReviews(RECENT_SIZE)),
  ])
  const posts = blog.ok ? ({ ok: true, value: blog.value.posts } as const) : blog

  return (
    <div className="flex flex-col gap-10">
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
              <RecentReviewRow key={review.id} review={review} />
            ))}
          </ul>
        ))}
      </Column>
    </div>
  )
}
