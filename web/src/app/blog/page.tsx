import { Suspense } from 'react'
import { PageBanner } from '@/components/ui/page-banner'
import { BlogExplorer } from '@/components/blog/blog-explorer'
import { BlogListSkeleton } from '@/components/blog/blog-skeleton'
import { filterPosts, toCardPost } from '@/lib/content/blog'
import { loadBlog } from '@/lib/content/load-blog'
import { toPublicationDate } from '@/lib/content/publication'

export const metadata = { title: '블로그 | perfan' }

export const dynamic = 'force-dynamic'

async function BlogContent() {
  const { posts, readable, drafts } = await loadBlog()
  const today = toPublicationDate(new Date().toISOString())
  const cards = filterPosts(posts, readable).map((post) => toCardPost(post, drafts.has(post.slug), today))
  return <BlogExplorer posts={cards} />
}

export default function BlogPage() {
  return (
    <main className="mx-auto flex w-full max-w-wide flex-col gap-6 px-gutter py-10 md:gap-10">
      <PageBanner image="/images/blog-banner.webp" title="Blog" description="만들면서 배운 것을 기록합니다." variant="center" />
      <Suspense fallback={<BlogListSkeleton />}>
        <BlogContent />
      </Suspense>
    </main>
  )
}
