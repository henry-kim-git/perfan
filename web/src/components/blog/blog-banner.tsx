import Image from 'next/image'

export function BlogBanner() {
  return (
    <section className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-active md:aspect-[2/1] lg:aspect-[3/1]">
      <Image
        src="/images/blog-banner.webp"
        alt=""
        fill
        priority
        sizes="(max-width: 2560px) 100vw, 2560px"
        className="object-cover object-center"
      />
      <div className="absolute inset-0 bg-linear-to-t from-ink/70 via-ink/10 to-transparent" />
      <div className="absolute bottom-0 left-0 flex flex-col gap-2 p-6 text-white md:p-10">
        <h1 className="text-display leading-none">Blog</h1>
        <p className="text-body">만들면서 배운 것을 기록합니다.</p>
      </div>
    </section>
  )
}
