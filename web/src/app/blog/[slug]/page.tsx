import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { adjacentPosts, filterPosts } from '@/lib/content/blog'
import { loadBlog } from '@/lib/content/load-blog'
import { PostCover } from '@/lib/content/post-cover'
import { renderMarkdown } from '@/lib/content/render'
import { siteOrigin } from '@/lib/site-origin'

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
  const images = post.cover ? [post.cover] : []
  return {
    metadataBase: new URL(siteOrigin),
    title: `${post.title} | perfan`,
    description: post.summary,
    openGraph: { type: 'article', title: post.title, description: post.summary, images },
    twitter: { card: post.cover ? 'summary_large_image' : 'summary' },
  }
}

export default async function BlogPostPage({ params }: { params: Params }) {
  const { post, posts, readable, drafts } = await findReadablePost((await params).slug)
  const { newer, older } = adjacentPosts(filterPosts(posts, readable), post.slug)
  const { content, toc, readingMinutes } = await renderMarkdown(post.body)

  return (
    <main>
      <article>
        <header>
          <h1>{post.title}</h1>
          {post.cover && <PostCover src={post.cover} displayWidth={768} />}
          <p>
            <time dateTime={post.date}>{post.date}</time> · {readingMinutes}분
            {drafts.has(post.slug) && <strong> · 미공개</strong>}
            {post.series && (
              <>
                {' · '}
                <Link href={`/blog?${new URLSearchParams({ series: post.series })}`}>{post.series}</Link>
              </>
            )}
          </p>
          {post.tags.length > 0 && (
            <p>
              {post.tags.map((tag) => (
                <Link key={tag} href={`/blog?${new URLSearchParams({ tag })}`}>
                  #{tag}{' '}
                </Link>
              ))}
            </p>
          )}
        </header>
        {toc.length > 0 && (
          <nav aria-label="목차">
            <ul>
              {toc.map((entry) => (
                <li key={entry.id} style={{ marginLeft: entry.depth === 3 ? '1em' : 0 }}>
                  <a href={`#${entry.id}`}>{entry.text}</a>
                </li>
              ))}
            </ul>
          </nav>
        )}
        {content}
      </article>
      <nav aria-label="이전/다음 글">
        {older && (
          <p>
            이전 글: <Link href={`/blog/${older.slug}`}>{older.title}</Link>
          </p>
        )}
        {newer && (
          <p>
            다음 글: <Link href={`/blog/${newer.slug}`}>{newer.title}</Link>
          </p>
        )}
        <p>
          <Link href="/blog">목록으로</Link>
        </p>
      </nav>
    </main>
  )
}
