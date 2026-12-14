import Image from 'next/image'

export const COVER_SIZE = { width: 1200, height: 630 }

export function PostCover({ src, displayWidth }: { src: string; displayWidth: number }) {
  return (
    <Image
      src={src}
      alt=""
      {...COVER_SIZE}
      sizes={`(max-width: ${displayWidth}px) 100vw, ${displayWidth}px`}
      style={{ width: '100%', maxWidth: displayWidth, height: 'auto' }}
    />
  )
}
