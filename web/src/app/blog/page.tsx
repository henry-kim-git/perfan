import { BlogBanner } from '@/components/blog/blog-banner'
import { BlogPostCard } from '@/components/blog/blog-post-card'
import { EmptyState } from '@/components/ui/state-panel'
import { Tabs } from '@/components/ui/tabs'
import { blogTabs, filterPosts } from '@/lib/content/blog'
import { loadBlog } from '@/lib/content/load-blog'

export const metadata = { title: '블로그 | perfan' }

type SearchParams = Promise<{ tag?: string | string[] }>

const single = (value: string | string[] | undefined) => (typeof value === 'string' && value ? value : null)

export default async function BlogPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const tag = single(params.tag)
  const { posts: allPosts, readable, drafts } = await loadBlog()
  const visiblePosts = filterPosts(allPosts, readable)
  const posts = filterPosts(visiblePosts, readable, { tag })
  const tabs = blogTabs(
    visiblePosts.flatMap((post) => post.tags),
    tag,
  )

  return (
    <main className="mx-auto flex w-full max-w-wide flex-col gap-10 px-gutter py-10">
      <BlogBanner />
      <Tabs items={tabs} label="태그" keepScroll />
      {posts.length === 0 ? (
        <EmptyState message="글이 없습니다." />
      ) : (
        <ul className="grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-6">
          {posts.map((post, index) => (
            <BlogPostCard key={post.slug} post={post} index={index} draft={drafts.has(post.slug)} />
          ))}
        </ul>
      )}
    </main>
  )
}
