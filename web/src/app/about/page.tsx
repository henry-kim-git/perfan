import Image from 'next/image'
import { connection } from 'next/server'
import { findAbout, type AboutImage, type AboutSection } from '@/lib/content/about'
import { renderMarkdown } from '@/lib/content/render'

export const metadata = { title: 'About | perfan' }

const ILLUSTRATION_SIZE = 800

function Illustration({ image }: { image: AboutImage }) {
  return <Image src={image.src} alt={image.alt} width={ILLUSTRATION_SIZE} height={ILLUSTRATION_SIZE} className="h-auto w-full" />
}

async function Story({ id, section }: { id: string; section: AboutSection }) {
  const { content } = await renderMarkdown(section.body)
  return (
    <section aria-labelledby={id}>
      <h2 id={id}>{section.title}</h2>
      {section.image && <Illustration image={section.image} />}
      {content}
    </section>
  )
}

export default async function AboutPage() {
  await connection()
  const about = findAbout()
  if (!about) {
    return (
      <main>
        <h1>About</h1>
        <p>준비 중입니다.</p>
      </main>
    )
  }

  return (
    <main>
      <h1>
        {about.tagline.map((line) => (
          <span key={line}>{line} </span>
        ))}
      </h1>
      {about.portrait && <Illustration image={about.portrait} />}
      <p>{about.intro}</p>

      <Story id="story-heading" section={about.story} />

      <section aria-labelledby="principles-heading">
        <h2 id="principles-heading">일하는 방식</h2>
        <ul>
          {about.principles.map((principle) => (
            <li key={principle.title}>
              <h3>{principle.title}</h3>
              <p>{principle.description}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="timeline-heading">
        <h2 id="timeline-heading">지나온 길</h2>
        <ol>
          {about.timeline.map((career) => (
            <li key={`${career.company}-${career.period}`}>
              <h3>{career.company}</h3>
              <p>{career.period}</p>
              <p>{career.role}</p>
              <p>{career.description}</p>
            </li>
          ))}
        </ol>
      </section>

      <Story id="interests-heading" section={about.interests} />

      {about.links.length > 0 && (
        <section aria-labelledby="contact-heading">
          <h2 id="contact-heading">연락처</h2>
          <ul>
            {about.links.map((link) => (
              <li key={link.url}>
                <a href={link.url} rel="noopener noreferrer">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  )
}
