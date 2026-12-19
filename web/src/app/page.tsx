import { ChannelDeck } from '@/components/home/channel-deck'

export default function Home() {
  return (
    <main className="mx-auto flex h-[calc(100dvh-var(--spacing-header)-1px)] max-w-tv flex-col gap-4 px-gutter pb-4 lg:gap-6 lg:pb-6">
      <h1 data-fade-on-leave className="pt-4 text-title leading-tight lg:pt-6">
        만들고, 듣고, 기록합니다.
        <span className="block text-body text-muted">프론트엔드 엔지니어 perfan의 개인 사이트 — 채널을 골라 보세요.</span>
      </h1>
      <ChannelDeck />
    </main>
  )
}
