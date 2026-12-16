'use client'

import Image from 'next/image'
import { useState } from 'react'
import { COVER_SIZE } from '@/lib/content/post-cover'

const FRAME = 'relative aspect-[4/3] w-full sm:aspect-[12/5] overflow-hidden bg-active-soft mask-b-from-45%'

export function CoverImage({ src, sizes }: { src: string | null; sizes: string }) {
  const [loaded, setLoaded] = useState(false)
  if (!src) {
    return <div className={FRAME} />
  }
  return (
    <div className={FRAME}>
      {!loaded && (
        <div className="absolute inset-0 animate-shimmer bg-linear-to-r from-active-soft via-border to-active-soft bg-[length:200%_100%] motion-reduce:animate-none" />
      )}
      <Image
        ref={(image) => {
          if (image?.complete && image.naturalWidth > 0) {
            setLoaded(true)
          }
        }}
        src={src}
        alt=""
        {...COVER_SIZE}
        sizes={sizes}
        onLoad={() => setLoaded(true)}
        className={`size-full object-cover transition duration-[1200ms] ease-soft group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  )
}
