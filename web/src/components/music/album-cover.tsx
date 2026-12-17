'use client'

import Image from 'next/image'
import { useState } from 'react'
import { coverSource } from '@/lib/music'

type CoverProps = { url: string | null; sizes: string }

const IMAGE_MOTION =
  'object-cover transition duration-[1200ms] ease-soft group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100'

const FADES = { none: '', bottom: 'mask-b-from-50% mask-b-to-92%', right: 'mask-r-from-20% mask-r-to-80%' }

type AlbumCoverProps = CoverProps & { fade?: keyof typeof FADES; className?: string }

export function AlbumCover({ url, sizes, fade = 'none', className = '' }: AlbumCoverProps) {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'failed'>('loading')
  const source = coverSource(url)
  const visible = source && status !== 'failed'
  return (
    <div className={`relative aspect-square overflow-hidden bg-active-soft ${FADES[fade]} ${className}`}>
      {!visible && (
        <span aria-hidden className="absolute inset-0 flex items-center justify-center text-title text-muted">
          ♪
        </span>
      )}
      {visible && status === 'loading' && (
        <div className="absolute inset-0 animate-shimmer bg-linear-to-r from-active-soft via-border to-active-soft bg-[length:200%_100%] motion-reduce:animate-none" />
      )}
      {visible && (
        <Image
          {...source}
          ref={(image) => {
            if (image?.complete && image.naturalWidth > 0) {
              setStatus('loaded')
            }
          }}
          alt=""
          fill
          sizes={sizes}
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('failed')}
          className={`${IMAGE_MOTION} ${status === 'loaded' ? 'opacity-100' : 'opacity-0'}`}
        />
      )}
    </div>
  )
}

export function CoverGlow({ url, sizes }: CoverProps) {
  const source = coverSource(url)
  if (!source) {
    return null
  }
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 opacity-0 blur-xl saturate-150 transition-opacity duration-700 group-hover:opacity-30 motion-reduce:transition-none"
    >
      <Image {...source} alt="" fill sizes={sizes} className="object-cover" />
    </div>
  )
}
