import Image from 'next/image'

export function BlogBanner() {
  return (
    <section className="relative mx-[calc(50%-50vw)] -mt-10 flex w-screen flex-col justify-end aspect-[4/3] md:aspect-[2/1] lg:aspect-[3/1]">
      <div className="absolute inset-0 mask-b-from-40%">
        <Image
          src="/images/blog-banner.webp"
          alt=""
          fill
          priority
          sizes="(max-width: 2560px) 100vw, 2560px"
          className="object-cover object-center"
        />
      </div>
      <div className="relative mx-auto flex w-full max-w-wide flex-col gap-2 px-gutter pb-2">
        <h1 className="text-display leading-none">Blog</h1>
        <p className="text-body text-muted">만들면서 배운 것을 기록합니다.</p>
      </div>
    </section>
  )
}
