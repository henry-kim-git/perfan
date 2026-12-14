import Image from 'next/image'
import type { ComponentProps } from 'react'

export function PostImage({ src, alt = '', width, height, title }: ComponentProps<'img'>) {
  if (typeof src === 'string' && width && height) {
    return (
      <Image
        src={src}
        alt={alt}
        title={title}
        width={Number(width)}
        height={Number(height)}
        sizes="(max-width: 768px) 100vw, 768px"
        style={{ maxWidth: '100%', height: 'auto' }}
      />
    )
  }
  return <img src={src} alt={alt} title={title} />
}
