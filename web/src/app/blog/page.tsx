import { Suspense } from 'react'
import { PageBanner } from '@/components/ui/page-banner'
import { BlogExplorer } from '@/components/blog/blog-explorer'
import { BlogListSkeleton } from '@/components/blog/blog-skeleton'
import { channelByHref } from '@/lib/channels'
import { filterPosts, toCardPost } from '@/lib/content/blog'
import { loadBlog } from '@/lib/content/load-blog'
import { toPublicationDate } from '@/lib/content/publication'
import { channelMetadata } from '@/lib/seo'

const CHANNEL = channelByHref('/blog')

export const metadata = channelMetadata(CHANNEL)

export const dynamic = 'force-dynamic'

async function BlogContent() {
  const { posts, readable, drafts } = await loadBlog()
  const today = toPublicationDate(new Date().toISOString())
  const cards = filterPosts(posts, readable).map((post) => toCardPost(post, drafts.has(post.slug), today))
  return <BlogExplorer posts={cards} />
}

export default function BlogPage() {
  return (
    <main className="mx-auto flex w-full max-w-wide flex-col gap-6 px-gutter py-10 md:gap-6">
      <PageBanner image={CHANNEL.banner} title={CHANNEL.label} description={CHANNEL.tagline} />
      <Suspense fallback={<BlogListSkeleton />}>
        <BlogContent />
      </Suspense>
    </main>
  )
}
