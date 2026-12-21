import type { ReactNode } from 'react'
import localFont from 'next/font/local'
import { ChromeGate } from '@/components/layout/chrome-gate'
import { ChannelTransitionProvider } from '@/components/home/channel-transition'
import { SiteFooter } from '@/components/layout/site-footer'
import { SiteHeader } from '@/components/layout/site-header'
import { Providers } from '@/lib/providers'
import './globals.css'

export const metadata = { title: 'perfan' }

const pretendard = localFont({
  src: './fonts/PretendardVariable.woff2',
  variable: '--font-pretendard',
  weight: '45 920',
  display: 'swap',
})

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko" className={pretendard.variable} data-scroll-behavior="smooth">
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="fixed top-2 left-2 z-[60] -translate-y-24 rounded-full bg-active px-4 py-2 text-caption font-semibold text-inverse focus-visible:translate-y-0"
        >
          본문으로 건너뛰기
        </a>
        <SiteHeader />
        <div id="main" tabIndex={-1} className="flex-1 outline-none">
          <Providers>
            <ChannelTransitionProvider>{children}</ChannelTransitionProvider>
          </Providers>
        </div>
        <ChromeGate>
          <SiteFooter />
        </ChromeGate>
      </body>
    </html>
  )
}
