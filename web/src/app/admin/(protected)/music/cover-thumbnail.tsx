export function CoverThumbnail({ url, className = 'size-12' }: { url: string | undefined; className?: string }) {
  const frame = `shrink-0 rounded-md bg-border object-cover ${className}`
  return url ? <img src={url} alt="" className={frame} /> : <span aria-hidden className={frame} />
}
