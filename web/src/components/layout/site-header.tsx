import { ChromeGate } from './chrome-gate'
import { HeaderShell } from './header-shell'
import { LogoMark } from './logo-mark'
import { MobileMenu } from './mobile-menu'
import { NavLink } from './nav-link'
import { NAV_ITEMS } from './nav-items'

export function SiteHeader() {
  return (
    <HeaderShell>
      <div className="mx-auto grid h-header max-w-tv grid-cols-[1fr_auto_1fr] items-center gap-4 px-gutter">
        <LogoMark />
        <ChromeGate>
          <nav aria-label="주 메뉴" className="col-start-3 hidden justify-end gap-8 lg:flex">
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.href} {...item} />
            ))}
          </nav>
          <div className="col-start-3 row-start-1 lg:hidden">
            <MobileMenu />
          </div>
        </ChromeGate>
      </div>
    </HeaderShell>
  )
}
