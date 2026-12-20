import Image from 'next/image'
import { BANNER_BOX, BANNER_MASK } from '@/lib/banner'

type PageBannerProps = { image: string; title: string; description: string }

const TEXT_SHADOW = '[text-shadow:0_2px_24px_rgb(0_0_0/0.45)]'
const DESCRIPTION_GLOW = '[text-shadow:0_0_14px_rgb(238_234_228/0.95)]'

export function PageBanner({ image, title, description }: PageBannerProps) {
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
      <div
        data-page-banner-text
        className="relative mx-auto my-auto flex w-full max-w-wide flex-col items-center gap-3 px-gutter pt-[calc(var(--spacing-header)+1px)] pb-1 text-center"
      >
        <h1
          data-page-banner-title
          className={`text-[length:clamp(2.25rem,0.5rem+5.5vw,7.5rem)] leading-[1.1] font-bold tracking-[-0.03em] text-white ${TEXT_SHADOW}`}
        >
          {title}
        </h1>
        <p className={`text-body font-medium text-fg/90 ${DESCRIPTION_GLOW}`}>{description}</p>
      </div>
    </section>
  )
}
