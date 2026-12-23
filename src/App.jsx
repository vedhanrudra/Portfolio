import { useEffect, useRef, useState } from 'react'
import Desk, { spots, colors } from './Desk.jsx'
import Panel from './Panel.jsx'
import Simple from './Simple.jsx'
import { profile } from './data.js'

export default function App() {
  const [open, setOpen] = useState(null)
  const [simple, setSimple] = useState(false)
  const last = useRef(null)

  const select = (id) => { last.current = document.activeElement; setOpen(id) }
  const close = () => { setOpen(null); last.current?.focus?.() }

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  if (simple) return <Simple onDesk={() => { setSimple(false); window.scrollTo(0, 0) }} />

  return (
    <div className="room">
      <Desk open={open} onSelect={select} onFail={() => setSimple(true)} />
      <header className="room-head">
        <div>
          <h1>{profile.name}</h1>
          <p>{profile.role}</p>
        </div>
        <button className="btn ghost" onClick={() => { setOpen(null); setSimple(true); window.scrollTo(0, 0) }}>Simple view</button>
      </header>
      {!open && (
        <footer className="dock">
          <p>Click anything on my desk. The lamp turns night into day.</p>
          <div>
            {spots.map((s) => <button key={s.id} style={{ '--c': colors[s.id] }} onClick={() => select(s.id)}>{s.label}</button>)}
          </div>
        </footer>
      )}
      {open && <Panel id={open} onClose={close} />}
    </div>
  )
}
