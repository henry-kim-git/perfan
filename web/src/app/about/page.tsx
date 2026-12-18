import Image from 'next/image'
import { connection } from 'next/server'
import type { ReactNode } from 'react'
import { CareerTimeline } from '@/components/about/career-timeline'
import { RecentActivity } from '@/components/about/recent-activity'
import { findAbout, isMailLink, type AboutImage, type AboutSection } from '@/lib/content/about'
import { renderMarkdown } from '@/lib/content/render'

export const metadata = { title: 'About | perfan' }

const ILLUSTRATION_SIZE = 800
const ILLUSTRATION_SIZES = '(max-width: 768px) 100vw, 640px'
const LINK_STYLE = 'text-title font-semibold underline-offset-4 transition-colors hover:text-active hover:underline'

const numberLabel = (index: number) => String(index + 1).padStart(2, '0')

function Illustration({ image, className = '' }: { image: AboutImage; className?: string }) {
  return (
    <Image
      src={image.src}
      alt={image.alt}
      width={ILLUSTRATION_SIZE}
      height={ILLUSTRATION_SIZE}
      sizes={ILLUSTRATION_SIZES}
      className={`h-auto w-full ${className}`}
    />
  )
}

type SectionFrameProps = { id: string; number: string; title: string; children: ReactNode }

function SectionFrame({ id, number, title, children }: SectionFrameProps) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-8 border-t border-border pt-6 md:gap-12">
      <h2 id={id} className="flex items-baseline gap-4 text-heading font-semibold">
        <span className="text-caption font-medium text-muted tabular-nums">{number}</span>
        {title}
      </h2>
      {children}
    </section>
  )
}

type StoryProps = { id: string; number: string; section: AboutSection; imageFirst: boolean }

async function Story({ id, number, section, imageFirst }: StoryProps) {
  const { content } = await renderMarkdown(section.body)
  return (
    <SectionFrame id={id} number={number} title={section.title}>
      <div className="grid items-center gap-8 md:grid-cols-2 md:gap-16">
        {section.image && <Illustration image={section.image} className={`max-w-lg justify-self-center ${imageFirst ? '' : 'md:order-2'}`} />}
        <div className="prose w-full max-w-prose">{content}</div>
      </div>
    </SectionFrame>
  )
}

function currentMonth() {
  const now = new Date()
  return { year: now.getFullYear(), month: now.getMonth() + 1 }
}

export default async function AboutPage() {
  await connection()
  const about = findAbout()
  if (!about) {
    return (
      <main className="mx-auto flex w-full max-w-wide flex-col gap-6 px-gutter py-10">
        <h1 className="text-display">About</h1>
        <p className="text-muted">준비 중입니다.</p>
      </main>
    )
  }

  return (
    <main className="mx-auto flex w-full max-w-wide flex-col gap-section px-gutter py-10">
      <section className="grid items-end gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] md:gap-16">
        <div className="flex flex-col gap-8">
          <h1 className="text-display">
            {about.tagline.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </h1>
          <p className="max-w-prose text-muted">{about.intro}</p>
        </div>
        {about.portrait && <Illustration image={about.portrait} className="max-w-sm justify-self-end max-md:order-first max-md:max-w-48" />}
      </section>

      <Story id="story-heading" number="01" section={about.story} imageFirst />

      <SectionFrame id="principles-heading" number="02" title="일하는 방식">
        <ol className="grid gap-x-16 gap-y-10 md:grid-cols-2">
          {about.principles.map((principle, index) => (
            <li key={principle.title} className="flex flex-col gap-3">
              <span className="text-caption font-medium text-point tabular-nums">{numberLabel(index)}</span>
              <h3 className="text-title font-semibold">{principle.title}</h3>
              <p className="text-muted">{principle.description}</p>
            </li>
          ))}
        </ol>
      </SectionFrame>

      <SectionFrame id="timeline-heading" number="03" title="지나온 길">
        <CareerTimeline careers={about.timeline} today={currentMonth()} />
      </SectionFrame>

      <SectionFrame id="recent-heading" number="04" title="요즘">
        <RecentActivity />
      </SectionFrame>

      <Story id="interests-heading" number="05" section={about.interests} imageFirst={false} />

      {about.links.length > 0 && (
        <SectionFrame id="contact-heading" number="06" title="연락처">
          <ul className="flex flex-wrap gap-x-10 gap-y-3">
            {about.links.map((link) => (
              <li key={link.url}>
                <a
                  href={link.url}
                  {...(isMailLink(link) ? {} : { target: '_blank' })}
                  rel="noopener noreferrer"
                  className={LINK_STYLE}
                >
                  {link.label} ↗
                </a>
              </li>
            ))}
          </ul>
        </SectionFrame>
      )}
    </main>
  )
}
