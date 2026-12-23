import { useEffect, useRef, useState } from 'react'
import { LedgerDemo, PharmacyDemo, CricketDemo } from './Demos.jsx'
import { colors } from './Desk.jsx'
import { profile, skills, projects, experience, education } from './data.js'

const demos = { ledger: LedgerDemo, pharmacy: PharmacyDemo, cricket: CricketDemo }

function Computer({ start = 'about' }) {
  const [tab, setTab] = useState(start)
  const project = projects.find((p) => p.id === tab)
  const Demo = project && demos[project.id]
  const tabs = [['about', 'About me'], ['ledger', 'SocioLedger'], ['pharmacy', 'Pharmacy shop'], ['cricket', 'CricVerse']]
  return (
    <>
      <div className="ptabs">
        {tabs.map(([id, label]) => <button key={id} aria-pressed={tab === id} onClick={() => setTab(id)}>{label}</button>)}
      </div>
      {!project ? (
        <>
          <h2>Hello, I’m {profile.name}</h2>
          <p className="where">{profile.role}</p>
          <p>{profile.summary}</p>
          <p><a className="solid" href={profile.resume} download>Download resume</a></p>
        </>
      ) : (
        <>
          <h2>{project.title}</h2>
          <p className="where">{project.where}</p>
          <ul>{project.points.map((t) => <li key={t}>{t}</li>)}</ul>
          <p className="stack">Built with {project.stack}.</p>
          <p className="where">Try a small demo made for this portfolio, with sample data:</p>
          <div className={`project ${project.id} bare`}><Demo /></div>
        </>
      )}
    </>
  )
}

function Experience() {
  return (
    <>
      <h2>Experience</h2>
      {experience.map((job) => (
        <article key={job.when}>
          <h3>{job.role}</h3>
          <p className="where">{job.place}<br />{job.when}</p>
          <ul>{job.points.map((t) => <li key={t}>{t}</li>)}</ul>
        </article>
      ))}
    </>
  )
}

function Skills() {
  return (
    <>
      <h2>Skills</h2>
      {skills.map((s) => (
        <article key={s.name}>
          <h3>{s.name}</h3>
          <ul className="tags">{s.items.map((i) => <li key={i} style={{ borderColor: s.color }}>{i}</li>)}</ul>
        </article>
      ))}
    </>
  )
}

function Education() {
  return (
    <>
      <h2>Education</h2>
      {education.map((e) => (
        <article key={e.degree}>
          <h3>{e.degree}</h3>
          <p className="where">{e.school}<br />{e.when}. {e.score}.</p>
        </article>
      ))}
    </>
  )
}

function Contact() {
  const [status, setStatus] = useState('')
  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text)
      setStatus(`Copied ${text}`)
    } catch {
      setStatus('Copy failed. Select the text and copy it.')
    }
  }
  const rows = [
    ['Email', profile.email, `mailto:${profile.email}`],
    ['Phone', profile.phone, `tel:${profile.phone.replace(/-/g, '')}`],
  ]
  return (
    <>
      <h2>Contact me</h2>
      {rows.map(([label, value, href]) => (
        <div className="contact" key={label}>
          <span>{label}<a href={href}>{value}</a></span>
          <button onClick={() => copy(value)}>Copy</button>
        </div>
      ))}
      <p className="links">
        <a className="solid" href={profile.github} target="_blank" rel="noreferrer">GitHub</a>
        <a className="solid" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
      </p>
      <p role="status">{status}</p>
    </>
  )
}

const project = (id) => () => <Computer start={id} />
const content = { ledger: project('ledger'), pharmacy: project('pharmacy'), cricket: project('cricket'), computer: Computer, frame: Experience, gem: Skills, book: Education, phone: Contact }

export default function Panel({ id, onClose }) {
  const Body = content[id]
  const button = useRef(null)
  useEffect(() => { button.current.focus() }, [id])
  return (
    <aside key={id} className="panel" style={{ '--c': colors[id] }} role="dialog" aria-label="Details">
      <button ref={button} className="close" onClick={onClose}>Back to desk</button>
      <Body />
    </aside>
  )
}
