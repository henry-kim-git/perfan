import Link from 'next/link'
import { connection } from 'next/server'
import { loadBlog } from '@/lib/content/load-blog'
import { listProjects } from '@/lib/content/portfolio'
import { pickLatestPosts, settle, type Settled } from '@/lib/home'
import { fetchLatestReviews, starGlyphs } from '@/lib/music'

const INTRODUCTION =
  '프론트엔드 엔지니어 perfan의 개인 사이트입니다. 기획에서 빠진 부분을 직접 정의하고, 화면보다 공통 구조를 먼저 설계합니다. 만든 프로젝트와 기술 글, 요즘 듣는 음악의 평론을 모았습니다.'

const SECTION_SIZE = 3

function Unavailable() {
  return <p>불러오지 못했습니다.</p>
}

function Empty() {
  return <p>준비 중입니다.</p>
}

function orFallback<T>(result: Settled<T[]>, render: (items: T[]) => React.ReactNode) {
  if (!result.ok) return <Unavailable />
  return result.value.length === 0 ? <Empty /> : render(result.value)
}

export default async function Home() {
  await connection()
  const [projects, blog, reviews] = await Promise.all([
    settle(Promise.resolve().then(() => listProjects().slice(0, SECTION_SIZE))),
    settle(loadBlog().then(({ posts, readable, drafts }) => ({ posts: pickLatestPosts(posts, readable, SECTION_SIZE), drafts }))),
    settle(fetchLatestReviews(SECTION_SIZE)),
  ])

  return (
    <main>
      <h1>perfan</h1>
      <p>{INTRODUCTION}</p>

      <section aria-labelledby="projects-heading">
        <h2 id="projects-heading">프로젝트</h2>
        {orFallback(projects, (items) => (
          <ul>
            {items.map((project) => (
              <li key={project.slug}>
                <Link href={`/portfolio#${project.slug}`}>
                  <h3>{project.title}</h3>
                </Link>
                <p>{project.summary}</p>
                <p>{project.period}</p>
              </li>
            ))}
          </ul>
        ))}
        <Link href="/portfolio">포트폴리오 전체 보기</Link>
      </section>

      <section aria-labelledby="posts-heading">
        <h2 id="posts-heading">최신 글</h2>
        {!blog.ok ? (
          <Unavailable />
        ) : blog.value.posts.length === 0 ? (
          <Empty />
        ) : (
          <ul>
            {blog.value.posts.map((post) => (
              <li key={post.slug}>
                <Link href={`/blog/${post.slug}`}>
                  <h3>{post.title}</h3>
                </Link>
                <time dateTime={post.date}>{post.date}</time>
                {blog.value.drafts.has(post.slug) && <strong> · 미공개</strong>}
                <p>{post.summary}</p>
              </li>
            ))}
          </ul>
        )}
        <Link href="/blog">블로그 전체 보기</Link>
      </section>

      <section aria-labelledby="reviews-heading">
        <h2 id="reviews-heading">최근 평론</h2>
        {orFallback(reviews, (items) => (
          <ul>
            {items.map((review) => (
              <li key={review.id}>
                <h3>{review.target.title}</h3>
                <p>{review.target.artistName}</p>
                <p>
                  <span role="img" aria-label={`10점 만점에 ${review.rating}점`}>
                    {starGlyphs(review.stars)}
                  </span>{' '}
                  <time dateTime={review.listenedOn}>{review.listenedOn}</time>
                </p>
              </li>
            ))}
          </ul>
        ))}
        <Link href="/music">음악 전체 보기</Link>
      </section>
    </main>
  )
}
