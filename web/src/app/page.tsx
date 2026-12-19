import { ChannelDeck } from '@/components/home/channel-deck'

const OPERATOR = 'font-light text-muted'

export default function Home() {
  return (
    <main className="mx-auto flex h-[calc(100dvh-var(--spacing-header)-1px)] max-w-tv flex-col gap-4 px-gutter pb-4 lg:gap-6 lg:pb-6">
      <div className="pt-4 lg:pt-6">
        <h1 className="text-heading font-bold leading-none tracking-[-0.03em]">
          perfan <span className={OPERATOR}>=</span> perfect <span className={OPERATOR}>+</span> plan
        </h1>
        <p className="mt-3 text-body text-muted">완벽한 건 없다고 생각하지만, 계획은 완벽을 기준으로 세웁니다.</p>
      </div>
      <ChannelDeck />
    </main>
  )
}
