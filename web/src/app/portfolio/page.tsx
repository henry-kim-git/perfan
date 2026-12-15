import { connection } from 'next/server'
import { listProjects } from '@/lib/content/portfolio'
import { renderMarkdown } from '@/lib/content/render'

export const metadata = { title: '포트폴리오 | perfan' }

const INTRODUCTION =
  '이력서에 적은 성과가 어떤 과정과 판단으로 나왔는지, 한국자산매입에서 진행한 프로젝트로 정리했습니다. 기획에서 빠진 부분은 직접 정의하고, 화면보다 공통 구조를 먼저 설계합니다. AI가 작성한 코드는 테스트와 리뷰를 통과해야만 반영되게 합니다.'

export default async function PortfolioPage() {
  await connection()
  const projects = listProjects()
  const rendered = await Promise.all(projects.map((project) => renderMarkdown(project.body, undefined, `${project.slug}-`)))

  return (
    <main>
      <h1>포트폴리오</h1>
      <p>{INTRODUCTION}</p>
      {projects.length === 0 ? (
        <p>준비 중입니다.</p>
      ) : (
        <>
          <nav aria-label="프로젝트 목차">
            <ol>
              {projects.map((project) => (
                <li key={project.slug}>
                  <a href={`#${project.slug}`}>{project.title}</a>
                  <p>{project.summary}</p>
                  <p>{project.period}</p>
                </li>
              ))}
            </ol>
          </nav>
          {projects.map((project, index) => (
            <section key={project.slug} id={project.slug} aria-labelledby={`${project.slug}-title`}>
              <h2 id={`${project.slug}-title`}>{project.title}</h2>
              {project.tags.length > 0 && <p>{project.tags.map((tag) => `#${tag}`).join(' ')}</p>}
              <dl>
                <dt>진행 기간</dt>
                <dd>{project.period}</dd>
                <dt>역할</dt>
                <dd>{project.role}</dd>
                <dt>기술 스택</dt>
                <dd>{project.stack.join(', ')}</dd>
              </dl>
              {rendered[index].content}
            </section>
          ))}
        </>
      )}
    </main>
  )
}
