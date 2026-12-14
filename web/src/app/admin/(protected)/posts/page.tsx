import Link from 'next/link'
import { fetchPostStates } from '@/lib/admin-posts'
import { toAdminRows } from '@/lib/content/admin-rows'
import { listPosts } from '@/lib/content/posts'
import { PostControls } from './post-controls'

export default async function AdminPostsPage() {
  const rows = toAdminRows(listPosts(), await fetchPostStates())

  return (
    <main>
      <h1>글 관리</h1>
      <p>
        <Link href="/admin">관리자 홈</Link>
      </p>
      {rows.length === 0 ? (
        <p>글이 없습니다.</p>
      ) : (
        <ul>
          {rows.map((row) => (
            <li key={row.slug}>
              <h2>{row.visible ? <Link href={`/blog/${row.slug}`}>{row.title}</Link> : row.title}</h2>
              <PostControls key={row.publishedDate} {...row} />
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
