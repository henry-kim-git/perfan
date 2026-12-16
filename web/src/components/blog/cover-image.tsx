'use client'

import Image from 'next/image'
import { useState } from 'react'
import { COVER_SIZE } from '@/lib/content/post-cover'

const FRAME = 'relative aspect-[1200/630] w-full overflow-hidden bg-active-soft'
const FADE_INTO_CARD = 'absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-surface to-transparent'

export function CoverImage({ src, sizes }: { src: string | null; sizes: string }) {
  const [loaded, setLoaded] = useState(false)
  if (!src) {
    return (
      <div className={FRAME}>
        <div className={FADE_INTO_CARD} />
      </div>
    )
  }
  return (
    <div className={FRAME}>
      {!loaded && (
        <div className="absolute inset-0 animate-shimmer bg-linear-to-r from-active-soft via-border to-active-soft bg-[length:200%_100%] motion-reduce:animate-none" />
      )}
      <Image
        ref={(image) => {
          if (image?.complete) {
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
      <div className={FADE_INTO_CARD} />
    </div>
  )
}
