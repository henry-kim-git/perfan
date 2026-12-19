import { ChannelDeck } from '@/components/home/channel-deck'

export default function Home() {
  return (
    <main className="mx-auto flex h-[calc(100dvh-var(--spacing-header)-1px)] max-w-tv flex-col px-gutter pt-4 pb-4 lg:pt-6 lg:pb-6">
      <h1 className="sr-only">perfan = perfect + plan</h1>
      <ChannelDeck />
    </main>
  )
}
