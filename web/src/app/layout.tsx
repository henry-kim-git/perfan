import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import localFont from 'next/font/local'
import { ChromeGate } from '@/components/layout/chrome-gate'
import { ChannelTransitionProvider } from '@/components/home/channel-transition'
import { SiteFooter } from '@/components/layout/site-footer'
import { SiteHeader } from '@/components/layout/site-header'
import { channelByHref } from '@/lib/channels'
import { Providers } from '@/lib/providers'
import { OPEN_GRAPH_BASE, SITE_DESCRIPTION, SITE_NAME, TWITTER_LARGE_IMAGE } from '@/lib/seo'
import { siteOrigin } from '@/lib/site-origin'
import './globals.css'

const DEFAULT_CHANNEL = channelByHref('/about')

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  openGraph: { ...OPEN_GRAPH_BASE, title: SITE_NAME, description: SITE_DESCRIPTION, images: [DEFAULT_CHANNEL.banner] },
  twitter: TWITTER_LARGE_IMAGE,
}

const pretendardLatin = localFont({
  src: './fonts/PretendardLatin.woff2',
  variable: '--font-pretendard-latin',
  weight: '45 920',
  display: 'swap',
  declarations: [{ prop: 'unicode-range', value: 'U+0020-007E,U+00A9,U+00B7,U+00D7,U+2013-2014,U+2018-2019,U+201C-201D,U+2022,U+2026,U+2190-2193' }],
})

const pretendardSymbols = localFont({
  src: './fonts/PretendardSymbols.woff2',
  variable: '--font-pretendard-symbols',
  weight: '45 920',
  display: 'swap',
  preload: false,
  declarations: [{ prop: 'unicode-range', value: 'U+00A0-017F,U+2000-206F,U+20A0-20BF,U+2100-27BF,U+3000-303F,U+FF01-FF5E' }],
})

const pretendardHangulCore = localFont({
  src: './fonts/PretendardHangulCore.woff2',
  variable: '--font-pretendard-hangul-core',
  weight: '45 920',
  display: 'swap',
  preload: false,
  declarations: [{ prop: 'unicode-range', value: 'U+AC01,U+AC04,U+AC10,U+AC1C,U+AC70,U+AC74,U+ACB0,U+ACF3,U+ACFC,U+AD00,U+AE00,U+AE30,U+AE34,U+AE38,U+AE4C,U+B04C,U+B098,U+B108,U+B274,U+B294,U+B2C8,U+B2E4,U+B2EB,U+B2F4,U+B6F0,U+B77D,U+B85C,U+B860,U+B97C,U+B9AC,U+B9D0,U+BA54,U+BAA8,U+BABB,U+BB38,U+BC29,U+BCF4,U+BCF8,U+C0AC,U+C0DD,U+C18C,U+C2B5,U+C2DD,U+C2EC,U+C544,U+C558,U+C5B4,U+C5C8,U+C5D0,U+C5F0,U+C5F4,U+C628,U+C62E,U+C640,U+C694,U+C73C,U+C744,U+C758,U+C774,U+C77C,U+C801,U+C815,U+C88B,U+C8FC,U+C998,U+C9C0,U+CC98,U+CDE8,U+D398,U+D480,U+D558,U+D55C,U+D560,U+D569,U+D5A5,U+D648' }],
})

const pretendardHangul = localFont({
  src: './fonts/PretendardHangul.woff2',
  variable: '--font-pretendard-hangul',
  weight: '45 920',
  display: 'swap',
  preload: false,
  declarations: [{ prop: 'unicode-range', value: 'U+3130-318F,U+AC00-D7A3' }],
})

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko" className={`${pretendardLatin.variable} ${pretendardSymbols.variable} ${pretendardHangulCore.variable} ${pretendardHangul.variable}`} data-scroll-behavior="smooth">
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
