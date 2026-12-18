import Image from 'next/image'
import { connection } from 'next/server'
import type { ReactNode } from 'react'
import { CareerTimeline } from '@/components/about/career-timeline'
import { RecentActivity } from '@/components/about/recent-activity'
import { findAbout, isMailLink, type AboutImage, type AboutSection } from '@/lib/content/about'
import { renderMarkdown } from '@/lib/content/render'

export const metadata = { title: 'About | perfan' }

const ILLUSTRATION_SIZE = 800
const ILLUSTRATION_SIZES = '(max-width: 1280px) 256px, 480px'
const STICKY = 'xl:sticky xl:top-[calc(var(--spacing-header)+2rem)]'
const NARROW_COLUMN = 'mx-auto w-full max-w-prose'
const LINK_STYLE = 'font-semibold underline-offset-4 transition-colors hover:text-active hover:underline'

function Illustration({ image }: { image: AboutImage }) {
  return (
    <Image
      src={image.src}
      alt={image.alt}
      width={ILLUSTRATION_SIZE}
      height={ILLUSTRATION_SIZE}
      sizes={ILLUSTRATION_SIZES}
      className="h-auto w-full max-w-64 xl:max-w-sm"
    />
  )
}

type FrameProps = { labelledBy?: string; lead?: ReactNode; aside?: ReactNode; divided?: boolean; children: ReactNode }

function Frame({ labelledBy, lead, aside, divided = true, children }: FrameProps) {
  const divider = divided ? 'border-border' : 'border-transparent'
  return (
    <section
      aria-labelledby={labelledBy}
      className="mx-auto w-full max-w-tv px-gutter xl:grid xl:grid-cols-[1fr_minmax(0,var(--container-prose))_1fr] xl:gap-x-12"
    >
      {lead && (
        <div className={`${NARROW_COLUMN} border-t ${divider} pt-6 xl:col-start-1 xl:row-start-1 xl:border-t-0`}>
          <div className={`${STICKY} xl:text-right`}>{lead}</div>
        </div>
      )}
      {aside && (
        <div className={`${NARROW_COLUMN} pt-6 xl:col-start-3 xl:row-start-1`}>
          <div className={STICKY}>{aside}</div>
        </div>
      )}
      <div className={`${NARROW_COLUMN} pt-6 xl:col-start-2 xl:row-start-1 xl:border-t ${divider}`}>{children}</div>
    </section>
  )
}

type SectionProps = { id: string; number: string; title: string; aside?: ReactNode; children: ReactNode }

function Section({ id, number, title, aside, children }: SectionProps) {
  return (
    <Frame
      labelledBy={id}
      aside={aside}
      lead={
        <h2 id={id} className="flex items-baseline gap-3 text-heading font-semibold xl:flex-col xl:items-end xl:gap-1 xl:text-title">
          <span className="text-caption font-medium text-muted tabular-nums">{number}</span>
          {title}
        </h2>
      }
    >
      {children}
    </Frame>
  )
}

type StoryProps = { id: string; number: string; section: AboutSection }

async function Story({ id, number, section }: StoryProps) {
  const { content } = await renderMarkdown(section.body)
  return (
    <Section id={id} number={number} title={section.title} aside={section.image && <Illustration image={section.image} />}>
      <div className="prose">{content}</div>
    </Section>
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
    <main className="flex w-full flex-col gap-section py-10">
      <div className="flex flex-col gap-8">
        <h1 className="mx-auto w-full max-w-tv px-gutter text-display">
          {about.tagline.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </h1>
        <Frame divided={false} aside={about.portrait && <Illustration image={about.portrait} />}>
          <p className="prose">{about.intro}</p>
        </Frame>
      </div>

      <Story id="story-heading" number="01" section={about.story} />

      <Section id="principles-heading" number="02" title="일하는 방식">
        <div className="prose">
          {about.principles.map((principle) => (
            <div key={principle.title}>
              <h3>{principle.title}</h3>
              <p>{principle.description}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section id="timeline-heading" number="03" title="지나온 길">
        <CareerTimeline careers={about.timeline} today={currentMonth()} />
      </Section>

      <Section id="recent-heading" number="04" title="요즘">
        <RecentActivity />
      </Section>

      <Story id="interests-heading" number="05" section={about.interests} />

      {about.links.length > 0 && (
        <Section id="contact-heading" number="06" title="연락처">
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
        </Section>
      )}
    </main>
  )
}
