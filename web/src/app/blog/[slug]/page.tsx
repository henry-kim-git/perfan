import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { AdjacentPosts } from '@/components/blog/adjacent-posts'
import { PostHeader } from '@/components/blog/post-header'
import { PostToc } from '@/components/blog/post-toc'
import { ReadingProgress } from '@/components/blog/reading-progress'
import { channelByHref } from '@/lib/channels'
import { adjacentPosts, filterPosts } from '@/lib/content/blog'
import { loadBlog } from '@/lib/content/load-blog'
import { POST_ARTICLE_ID } from '@/lib/content/post-detail'
import { renderMarkdown } from '@/lib/content/render'
import { OPEN_GRAPH_BASE, TWITTER_LARGE_IMAGE } from '@/lib/seo'

type Params = Promise<{ slug: string }>

export function generateStaticParams() {
  return []
}

async function findReadablePost(slug: string) {
  const blog = await loadBlog()
  const post = blog.posts.find((each) => each.slug === slug)
  if (!post || !blog.readable.has(slug)) {
    notFound()
  }
  return { post, ...blog }
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { post } = await findReadablePost((await params).slug)
  return {
    title: post.title,
    description: post.summary,
    openGraph: {
      ...OPEN_GRAPH_BASE,
      type: 'article',
      title: post.title,
      description: post.summary,
      publishedTime: post.date,
      images: [post.cover ?? channelByHref('/blog').banner],
    },
    twitter: TWITTER_LARGE_IMAGE,
  }
}

export default async function BlogPostPage({ params }: { params: Params }) {
  const { post, posts, readable, drafts } = await findReadablePost((await params).slug)
  const { newer, older } = adjacentPosts(filterPosts(posts, readable), post.slug)
  const { content, toc, readingMinutes } = await renderMarkdown(post.body)

  return (
    <main className="pb-24">
      <ReadingProgress />
      <PostHeader
        title={post.title}
        date={post.date}
        minutes={readingMinutes}
        tags={post.tags}
        draft={drafts.has(post.slug)}
      />
      <div className="mx-auto max-w-tv px-gutter xl:grid xl:grid-cols-[1fr_minmax(0,var(--container-prose))_1fr] xl:gap-x-12">
        <article
          id={POST_ARTICLE_ID}
          className="prose mx-auto w-full max-w-prose xl:col-start-2 xl:row-start-1"
        >
          {content}
        </article>
        {toc.length > 0 && (
          <aside className="hidden xl:col-start-3 xl:row-start-1 xl:block">
            <PostToc toc={toc} />
          </aside>
        )}
      </div>
      <AdjacentPosts older={older} newer={newer} />
    </main>
  )
}
