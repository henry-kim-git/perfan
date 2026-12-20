import { findAbout, isMailLink } from '@/lib/content/about'
import { AdminLink } from './admin-link'

const COPYRIGHT_YEAR = 2026
const LINK_STYLE = 'underline-offset-4 transition-colors hover:text-active hover:underline'

export function SiteFooter() {
  const links = findAbout()?.links ?? []
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-tv flex-col gap-2 px-gutter py-8 text-caption text-muted sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-4">
          <span>© {COPYRIGHT_YEAR} perfan</span>
          <AdminLink className={LINK_STYLE} />
        </p>
        {links.length > 0 && (
          <ul aria-label="연락처" className="flex flex-wrap gap-x-6 gap-y-1">
            {links.map((link) => (
              <li key={link.url}>
                <a
                  href={link.url}
                  {...(isMailLink(link) ? {} : { target: '_blank' })}
                  rel="noopener noreferrer"
                  className={LINK_STYLE}
                >
                  {link.label} ↗
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </footer>
  )
}
