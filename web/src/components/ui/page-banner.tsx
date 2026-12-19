import Image from 'next/image'

type PageBannerProps = { image: string; title: string; description: string }

export function PageBanner({ image, title, description }: PageBannerProps) {
  return (
    <section data-page-banner className="relative mx-[calc(50%-50vw)] -mt-10 flex w-screen flex-col justify-end aspect-[5/4] md:aspect-[2/1] lg:aspect-[3/1]">
      <div className="absolute inset-0 mask-b-from-40%">
        <Image
          src={image}
          alt=""
          fill
          priority
          sizes="(max-width: 2560px) 100vw, 2560px"
          className="object-cover object-center"
        />
      </div>
      <div className="relative mx-auto flex w-full max-w-wide flex-col gap-2 px-gutter pb-2">
        <h1 className="text-display leading-none">{title}</h1>
        <p className="text-body text-muted">{description}</p>
      </div>
    </section>
  )
}
