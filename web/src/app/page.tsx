import { ChannelDeck } from '@/components/home/channel-deck'

export default function Home() {
  return (
    <main className="mx-auto flex h-[calc(100dvh-var(--spacing-header)-1px)] max-w-tv flex-col gap-4 px-gutter pb-4 lg:gap-6 lg:pb-6">
      <h1 data-fade-on-leave className="pt-4 text-title leading-tight lg:pt-6">
        완벽한 건 없다고 믿으면서, 늘 완벽을 계획합니다.
        <span className="mt-1 block max-w-3xl text-body text-muted">
          perfan은 Perfect와 Plan을 합친 이름입니다. 닿을 수 없는 완벽을 향해 계획하고 시도하는 과정을 이곳에 남깁니다.
          세 채널의 풍경은 제가 닿고 싶은 이상향이고, 아이러니하게도 모두 AI가 그린 가짜입니다.
        </span>
      </h1>
      <ChannelDeck />
    </main>
  )
}
