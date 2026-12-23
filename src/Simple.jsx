import { useState } from 'react'
import Gem from './Gem.jsx'
import { LedgerDemo, PharmacyDemo, CricketDemo } from './Demos.jsx'
import { profile, skills, projects, experience, education } from './data.js'

const demos = { ledger: LedgerDemo, pharmacy: PharmacyDemo, cricket: CricketDemo }

export default function Simple({ onDesk }) {
  const [active, setActive] = useState(0)
  const [copied, setCopied] = useState('')
  const group = skills[active]

  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(`Copied ${text}`)
    } catch {
      setCopied('Copy failed. Select the text and copy it.')
    }
  }
  // Scroll without changing the URL.
  const go = (id) => (e) => {
    e.preventDefault()
    document.getElementById(id).scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <>
      <header className="hero">
        <nav>
          <strong>{profile.name}</strong>
          {onDesk && <button className="btn ghost" onClick={onDesk}>Back to the desk</button>}
          <span>
            {['work', 'experience', 'contact'].map((id) => (
              <a key={id} href={`#${id}`} onClick={go(id)}>{id[0].toUpperCase() + id.slice(1)}</a>
            ))}
          </span>
        </nav>
        <div className="hero-grid">
          <div>
            <h1>I build the screens people do their daily work in.</h1>
            <p className="role">{profile.role}</p>
            <p>{profile.summary}</p>
            <div className="actions">
              <a className="btn" href="#work" onClick={go('work')}>Try my project demos</a>
              <a className="btn ghost" href={profile.resume} download>Download resume</a>
            </div>
          </div>
          <div className="stage">
            <Gem color={group.color} />
            <p className="hint">Drag the stone. Pick a facet of my skills.</p>
            <div className="tabs" role="group" aria-label="Skill groups">
              {skills.map((s, i) => (
                <button key={s.name} aria-pressed={i === active} style={{ '--c': s.color }} onClick={() => setActive(i)}>{s.name}</button>
              ))}
            </div>
            <ul className="skills" aria-live="polite">
              {group.items.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>
        </div>
      </header>

      <main>
        <section id="work">
          <h2>Work you can try</h2>
          <p className="lead">Each demo is a small version written for this portfolio, using sample data. The text beside it describes the real project.</p>
          {projects.map((p) => {
            const Demo = demos[p.id]
            return (
              <article key={p.id} className={`project ${p.id}`}>
                <div>
                  <h3>{p.title}</h3>
                  <p className="where">{p.where}</p>
                  <ul>{p.points.map((t) => <li key={t}>{t}</li>)}</ul>
                  <p className="stack">Built with {p.stack}.</p>
                </div>
                <Demo />
              </article>
            )
          })}
        </section>

        <section id="experience">
          <h2>Experience</h2>
          {experience.map((job) => (
            <div key={job.when} className="row">
              <p className="when">{job.when}</p>
              <div>
                <h3>{job.role}</h3>
                <p className="where">{job.place}</p>
                <ul>{job.points.map((t) => <li key={t}>{t}</li>)}</ul>
              </div>
            </div>
          ))}
          <h2>Education</h2>
          {education.map((e) => (
            <div key={e.degree} className="row">
              <p className="when">{e.when}</p>
              <div>
                <h3>{e.degree}</h3>
                <p className="where">{e.school}. {e.score}.</p>
              </div>
            </div>
          ))}
        </section>
      </main>

      <footer id="contact">
        <h2>Let’s talk about your front-end role</h2>
        <p className="mail"><a href={`mailto:${profile.email}`}>{profile.email}</a></p>
        <p><a href={`tel:${profile.phone.replace(/-/g, '')}`}>{profile.phone}</a></p>
        <div className="actions">
          <button className="btn" onClick={() => copy(profile.email)}>Copy email</button>
          <a className="btn ghost" href={profile.github} target="_blank" rel="noreferrer">GitHub</a>
          <a className="btn ghost" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          <a className="btn ghost" href={profile.resume} download>Download resume</a>
        </div>
        <p role="status" className="hint">{copied}</p>
      </footer>
    </>
  )
}
