const COPYRIGHT_YEAR = 2026

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-tv flex-col gap-2 px-gutter py-8 text-caption text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>© {COPYRIGHT_YEAR} perfan</p>
        <p>FrontEnd Developer Henry&apos;s Portfolio</p>
      </div>
    </footer>
  )
}
