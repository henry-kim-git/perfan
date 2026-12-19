import { ChannelDeck } from '@/components/home/channel-deck'

export default function Home() {
  return (
    <main className="mx-auto flex h-[calc(100dvh-var(--spacing-header)-1px)] max-w-tv flex-col gap-4 px-gutter pb-4 lg:gap-6 lg:pb-6">
      <h1 className="pt-4 text-title leading-tight lg:pt-6">
        perfan = perfect + plan
        <span className="mt-1 block text-body text-muted">완벽한 건 없다고 생각하지만, 계획은 완벽을 기준으로 세웁니다.</span>
      </h1>
      <ChannelDeck />
    </main>
  )
}
