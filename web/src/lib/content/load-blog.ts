import { withPublishedDates } from './blog'
import { listPosts } from './posts'
import { fetchPostAccess } from './visibility'

export async function loadBlog() {
  const allPosts = listPosts()
  const { readable, drafts, publishedAt } = await fetchPostAccess(allPosts.map((post) => post.slug))
  return { posts: withPublishedDates(allPosts, publishedAt), readable, drafts }
}
