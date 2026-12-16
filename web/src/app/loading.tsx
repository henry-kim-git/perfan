const DOT_DELAYS_MS = [0, 150, 300]

export default function Loading() {
  return (
    <div role="status" aria-label="불러오는 중" className="flex min-h-[60dvh] items-center justify-center">
      <div className="fixed inset-x-0 top-0 z-50 h-1 overflow-hidden">
        <div className="h-full w-1/3 animate-progress bg-point motion-reduce:animate-none" />
      </div>
      <div className="flex gap-2">
        {DOT_DELAYS_MS.map((delay) => (
          <span
            key={delay}
            style={{ animationDelay: `${delay}ms` }}
            className="size-3 animate-dot rounded-full bg-active motion-reduce:animate-none"
          />
        ))}
      </div>
    </div>
  )
}
