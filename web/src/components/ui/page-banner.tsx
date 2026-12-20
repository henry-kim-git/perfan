import Image from 'next/image'
import { BANNER_BOX, BANNER_MASK } from '@/lib/banner'

type PageBannerProps = { image: string; title: string; description: string }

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
      <div data-page-banner-text className="relative mx-auto flex w-full max-w-wide flex-col gap-2 px-gutter pb-2">
        <h1 data-page-banner-title className="text-display leading-none">{title}</h1>
        <p className="text-body text-muted">{description}</p>
      </div>
    </section>
  )
}
