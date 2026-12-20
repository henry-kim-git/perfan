import Image from 'next/image'
import { BANNER_BOX, BANNER_MASK } from '@/lib/banner'

export type BannerVariant = 'overlay' | 'center' | 'ink'

type PageBannerProps = { image: string; title: string; description: string; variant: BannerVariant }

const TEXT_BASE = 'relative mx-auto flex w-full max-w-wide flex-col gap-2 px-gutter'
const WHITE_SHADOW = '[text-shadow:0_2px_28px_rgb(0_0_0/0.5)]'

const TEXT_BOX: Record<BannerVariant, string> = {
  overlay: `${TEXT_BASE} my-auto pt-[calc(var(--spacing-header)+1px)] text-white`,
  center: `${TEXT_BASE} my-auto items-center pt-[calc(var(--spacing-header)+1px)] text-center text-white`,
  ink: `${TEXT_BASE} pb-2`,
}

const TITLE: Record<BannerVariant, string> = {
  overlay: `text-display leading-none font-black ${WHITE_SHADOW}`,
  center: `text-display leading-none font-black ${WHITE_SHADOW}`,
  ink: 'text-display leading-none font-black',
}

const DESCRIPTION: Record<BannerVariant, string> = {
  overlay: `text-body text-white ${WHITE_SHADOW}`,
  center: `text-body text-white ${WHITE_SHADOW}`,
  ink: 'w-fit rounded-full bg-bg/80 px-3 py-1 text-body text-fg',
}

export function PageBanner({ image, title, description, variant }: PageBannerProps) {
  return (
    <section data-page-banner className={BANNER_BOX}>
      <div data-page-banner-image className="absolute inset-0" style={{ maskImage: BANNER_MASK }}>
        <Image
          src={image}
          alt=""
          fill
          priority
          sizes="(max-width: 2560px) 100vw, 2560px"
          className="object-cover object-center"
        />
      </div>
      <div data-page-banner-text className={TEXT_BOX[variant]}>
        <h1 data-page-banner-title className={TITLE[variant]}>
          {title}
        </h1>
        <p className={DESCRIPTION[variant]}>{description}</p>
      </div>
    </section>
  )
}
