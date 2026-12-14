import Link from 'next/link'
import { filterPosts } from '@/lib/content/blog'
import { loadBlog } from '@/lib/content/load-blog'
import { PostCover } from '@/lib/content/post-cover'

export const metadata = { title: '블로그 | perfan' }

type SearchParams = Promise<{ tag?: string | string[]; series?: string | string[] }>

const single = (value: string | string[] | undefined) => (typeof value === 'string' && value ? value : null)

const filterHref = (key: 'tag' | 'series', value: string) => `/blog?${new URLSearchParams({ [key]: value })}`

export default async function BlogPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const tag = single(params.tag)
  const series = single(params.series)
  const { posts: allPosts, readable, drafts } = await loadBlog()
  const visiblePosts = filterPosts(allPosts, readable)
  const posts = filterPosts(visiblePosts, readable, { tag, series })
  const allTags = [...new Set(visiblePosts.flatMap((post) => post.tags))].toSorted()
  const allSeries = [...new Set(visiblePosts.flatMap((post) => (post.series ? [post.series] : [])))].toSorted()

  return (
    <main>
      <h1>블로그</h1>
      <nav aria-label="필터">
        <p>
          <Link href="/blog">전체</Link>
        </p>
        {allTags.length > 0 && (
          <p>
            태그:{' '}
            {allTags.map((name) => (
              <Link key={name} href={filterHref('tag', name)} aria-current={name === tag ? 'page' : undefined}>
                #{name}{' '}
              </Link>
            ))}
          </p>
        )}
        {allSeries.length > 0 && (
          <p>
            시리즈:{' '}
            {allSeries.map((name) => (
              <Link key={name} href={filterHref('series', name)} aria-current={name === series ? 'page' : undefined}>
                {name}{' '}
              </Link>
            ))}
          </p>
        )}
      </nav>
      {posts.length === 0 ? (
        <p>글이 없습니다.</p>
      ) : (
        <ul>
          {posts.map((post) => (
            <li key={post.slug}>
              <Link href={`/blog/${post.slug}`}>
                {post.cover && <PostCover src={post.cover} displayWidth={360} />}
                <h2>{post.title}</h2>
              </Link>
              <time dateTime={post.date}>{post.date}</time>
              {post.series && <span> · {post.series}</span>}
              {drafts.has(post.slug) && <strong> · 미공개</strong>}
              <p>{post.summary}</p>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
