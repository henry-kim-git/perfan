import Image from 'next/image'
import { BANNER_BOX, BANNER_MASK } from '@/lib/banner'

type PageBannerProps = { image: string; title: string; description: string }

const TITLE_SIZE = '[--banner-title:clamp(2.25rem,0.5rem+5.5vw,7.5rem)]'
const TEXT_SHADOW = '[text-shadow:0_2px_24px_rgb(0_0_0/0.45)]'

export function PageBanner({ image, title, description }: PageBannerProps) {
  return (
    <section data-page-banner className={`relative flex flex-col items-center ${TITLE_SIZE}`}>
      <div className={BANNER_BOX}>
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
        <h1
          data-page-banner-title
          data-page-banner-rise
          className={`relative mx-auto w-full max-w-wide translate-y-[calc(var(--banner-title)*0.3)] px-gutter text-center text-[length:var(--banner-title)] leading-[1.1] font-bold tracking-[-0.03em] text-white ${TEXT_SHADOW}`}
        >
          {title}
        </h1>
      </div>
      <p data-page-banner-rise className="relative mt-[calc(var(--banner-title)*0.3+0.25rem)] px-gutter text-center text-body font-medium text-muted">
        {description}
      </p>
    </section>
  )
}
