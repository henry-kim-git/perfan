import { ChromeGate } from './chrome-gate'
import { LogoMark } from './logo-mark'
import { MobileMenu } from './mobile-menu'
import { NavLink } from './nav-link'
import { NAV_ITEMS } from './nav-items'

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg">
      <div className="mx-auto grid max-w-tv grid-cols-[1fr_auto_1fr] items-center gap-4 px-gutter h-header">
        <ChromeGate>
          <p className="text-caption hidden text-muted md:block">FrontEnd Developer</p>
        </ChromeGate>
        <LogoMark />
        <ChromeGate>
          <nav aria-label="주 메뉴" className="col-start-3 hidden justify-end gap-8 lg:flex">
            {NAV_ITEMS.map((item, index) => (
              <NavLink key={item.href} {...item} index={index} />
            ))}
          </nav>
          <div className="col-start-3 row-start-1 lg:hidden">
            <MobileMenu />
          </div>
        </ChromeGate>
      </div>
    </header>
  )
}
