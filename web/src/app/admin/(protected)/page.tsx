import Link from 'next/link'
import { cardClass, PageTitle } from '@/components/admin/ui'

const MENUS = [
  { href: '/admin/posts', title: '글 관리', description: '글 노출 여부와 게시일을 바꿉니다' },
  { href: '/admin/music', title: '음악 관리', description: '평론을 쓰고 고치고 지웁니다' },
]

export default function AdminHomePage() {
  return (
    <>
      <PageTitle title="대시보드" />
      <ul className="grid gap-4 sm:grid-cols-2">
        {MENUS.map(({ href, title, description }) => (
          <li key={href}>
            <Link href={href} className={`${cardClass} block h-full p-6 transition-colors hover:border-active`}>
              <span className="block text-title font-bold">{title}</span>
              <span className="text-caption text-muted">{description}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
