export function entryDelay(previousStartAt: number | null, now: number, staggerMs: number) {
  if (previousStartAt === null) return 0
  return Math.max(0, previousStartAt + staggerMs - now)
}
