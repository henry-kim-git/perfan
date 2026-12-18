import { connection } from 'next/server'
import { findAbout } from '@/lib/content/about'
import { renderMarkdown } from '@/lib/content/render'

export const metadata = { title: 'About | perfan' }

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
  const { content } = await renderMarkdown(about.body)

  return (
    <main>
      <h1>About</h1>
      <p>{about.intro}</p>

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

      <section aria-labelledby="site-heading">
        <h2 id="site-heading">이 사이트에 대해</h2>
        {content}
      </section>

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
