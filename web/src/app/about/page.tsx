import Image from 'next/image'
import { connection } from 'next/server'
import type { ReactNode } from 'react'
import { CareerTimeline } from '@/components/about/career-timeline'
import { RecentActivity } from '@/components/about/recent-activity'
import { PageBanner } from '@/components/ui/page-banner'
import { findAbout, isMailLink, type AboutImage, type AboutSection } from '@/lib/content/about'
import { renderMarkdown } from '@/lib/content/render'

export const metadata = { title: 'About | perfan' }

const BANNER_IMAGE = '/images/about-banner.webp'
const ILLUSTRATION_SIZE = 800
const ILLUSTRATION_SIZES = '(max-width: 1280px) 256px, 480px'
const ASIDE_ILLUSTRATION = 'max-w-64 xl:max-w-sm'
const STICKY = 'xl:sticky xl:top-[calc(var(--spacing-header)+2rem)]'
const NARROW_COLUMN = 'mx-auto w-full max-w-prose'
const LINK_STYLE = 'font-semibold underline-offset-4 transition-colors hover:text-active hover:underline'

function Illustration({ image, className = ASIDE_ILLUSTRATION }: { image: AboutImage; className?: string }) {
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

type FrameProps = {
  labelledBy?: string
  lead?: ReactNode
  aside?: ReactNode
  asideAfter?: boolean
  divided?: boolean
  children: ReactNode
}

function Frame({ labelledBy, lead, aside, asideAfter = false, divided = true, children }: FrameProps) {
  const divider = divided ? 'border-border' : 'border-transparent'
  const asideOrder = asideAfter ? 'order-last xl:order-none' : ''
  return (
    <section
      aria-labelledby={labelledBy}
      className="mx-auto flex w-full max-w-tv flex-col px-gutter xl:grid xl:grid-cols-[minmax(0,1fr)_minmax(0,var(--container-prose))_minmax(0,1fr)] xl:gap-x-12"
    >
      {lead && (
        <div className={`${NARROW_COLUMN} border-t ${divider} pt-6 xl:col-start-1 xl:row-start-1 xl:border-t-0`}>
          <div className={`${STICKY} xl:text-right`}>{lead}</div>
        </div>
      )}
      {aside && (
        <div className={`${NARROW_COLUMN} ${asideOrder} pt-6 xl:col-start-3 xl:row-start-1`}>
          {aside}
        </div>
      )}
      <div className={`${NARROW_COLUMN} pt-6 xl:col-start-2 xl:row-start-1 xl:border-t ${divider}`}>{children}</div>
    </section>
  )
}

type SectionProps = {
  id: string
  number: string
  title: string
  aside?: ReactNode
  asideAfter?: boolean
  divided?: boolean
  children: ReactNode
}

function Section({ id, number, title, aside, asideAfter, divided, children }: SectionProps) {
  return (
    <Frame
      labelledBy={id}
      aside={aside}
      asideAfter={asideAfter}
      divided={divided}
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
      <main className="flex w-full flex-col pt-10 pb-chapter">
        <PageBanner image={BANNER_IMAGE} title="About" description="준비 중입니다." />
      </main>
    )
  }

  return (
    <main className="flex w-full flex-col gap-chapter pt-10 pb-[calc(var(--spacing-chapter)/2)]">
      <div className="flex flex-col gap-8 md:gap-14">
        <PageBanner image={BANNER_IMAGE} title="About" description={about.tagline.join(' ')} />
        <Frame divided={false}>
          <div className="prose">
            <p>{about.intro}</p>
          </div>
        </Frame>
      </div>

      <Story id="story-heading" number="01" section={about.story} />

      <Story id="interests-heading" number="02" section={about.interests} />

      <Section id="principles-heading" number="03" title="일하는 방식">
        <div className="prose flex flex-col gap-10">
          {about.principles.map((principle, index) => (
            <div key={principle.title}>
              <span className="text-caption font-medium text-point tabular-nums">{String(index + 1).padStart(2, '0')}</span>
              <h3 className="mt-1">{principle.title}</h3>
              <p className="mt-2 mb-0">{principle.description}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section id="timeline-heading" number="04" title="지나온 길">
        <CareerTimeline careers={about.timeline} today={currentMonth()} />
      </Section>

      <Section id="recent-heading" number="05" title="요즘">
        <RecentActivity />
      </Section>

      {about.links.length > 0 && (
        <Section
          id="contact-heading"
          number="06"
          title="연락처"
          aside={about.contactImage && <Illustration image={about.contactImage} />}
          asideAfter
        >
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
