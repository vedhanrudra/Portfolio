// Small demos written for this portfolio, with sample data. They are not the original products.
import { useState } from 'react'

const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN')

export function LedgerDemo() {
  const [weight, setWeight] = useState('10')
  const [rate, setRate] = useState('7000')
  const [making, setMaking] = useState('8')
  const [paid, setPaid] = useState('50000')
  const num = (v) => Math.max(0, Number(v) || 0)
  const metal = num(weight) * num(rate)
  const charge = (metal * num(making)) / 100
  const total = metal + charge
  const balance = total - num(paid)
  const field = (label, value, set) => (
    <label>{label}<input type="number" min="0" value={value} onChange={(e) => set(e.target.value)} /></label>
  )
  return (
    <div className="demo">
      <h4>Sales voucher</h4>
      <div className="fields">
        {field('Gold weight (g)', weight, setWeight)}
        {field('Rate per gram (₹)', rate, setRate)}
        {field('Making charge (%)', making, setMaking)}
        {field('Amount received (₹)', paid, setPaid)}
      </div>
      <table>
        <tbody>
          <tr><td>Metal value</td><td>{inr(metal)}</td></tr>
          <tr><td>Making charge</td><td>{inr(charge)}</td></tr>
          <tr className="sum"><td>Voucher total</td><td>{inr(total)}</td></tr>
          <tr><td>Received</td><td>{inr(num(paid))}</td></tr>
          <tr className="sum"><td>{balance >= 0 ? 'Customer owes' : 'Advance with you'}</td><td>{inr(Math.abs(balance))}</td></tr>
        </tbody>
      </table>
    </div>
  )
}

const products = [
  { id: 1, name: 'Vitamin C tablets', price: 120, stock: 20 },
  { id: 2, name: 'Digital thermometer', price: 199, stock: 8 },
  { id: 3, name: 'Hand sanitizer', price: 85, stock: 35 },
  { id: 4, name: 'First aid kit', price: 349, stock: 5 },
]

export function PharmacyDemo() {
  const [cart, setCart] = useState({})
  const [admin, setAdmin] = useState(false)
  const change = (id, by) => setCart((c) => ({ ...c, [id]: Math.max(0, (c[id] || 0) + by) }))
  const total = products.reduce((s, p) => s + p.price * (cart[p.id] || 0), 0)
  const count = Object.values(cart).reduce((s, q) => s + q, 0)
  return (
    <div className="demo">
      <div className="demo-head">
        <h4>{admin ? 'Admin: stock' : 'Shop'}</h4>
        <button className="chip" onClick={() => setAdmin(!admin)}>{admin ? 'Back to shop' : 'Open admin view'}</button>
      </div>
      <ul className="items">
        {products.map((p) => {
          const q = cart[p.id] || 0
          return (
            <li key={p.id}>
              <span>{p.name}<small>{inr(p.price)}</small></span>
              {admin ? (
                <b>{p.stock - q} left</b>
              ) : (
                <span className="stepper">
                  <button aria-label={`Remove one ${p.name}`} disabled={!q} onClick={() => change(p.id, -1)}>−</button>
                  <output>{q}</output>
                  <button aria-label={`Add one ${p.name}`} disabled={q >= p.stock} onClick={() => change(p.id, 1)}>+</button>
                </span>
              )}
            </li>
          )
        })}
      </ul>
      <p className="total">{count} in cart <strong>{inr(total)}</strong></p>
    </div>
  )
}

export function CricketDemo() {
  const [balls, setBalls] = useState([])
  const legal = balls.filter((b) => b !== 'Wd').length
  const runs = balls.reduce((s, b) => s + (b === 'Wd' ? 1 : b === 'W' ? 0 : b), 0)
  const wickets = balls.filter((b) => b === 'W').length
  const over = legal >= 12 || wickets >= 10
  return (
    <div className="demo">
      <h4>Two-over challenge</h4>
      <p className="score" aria-live="polite">{runs}/{wickets}<small>{Math.floor(legal / 6)}.{legal % 6} overs</small></p>
      <div className="balls">
        {balls.length === 0 && <span className="hint">Tap a button to bowl the first ball.</span>}
        {balls.map((b, i) => <i key={i} className={b === 'W' ? 'out' : b === 4 || b === 6 ? 'big' : ''}>{b}</i>)}
      </div>
      <div className="pad">
        {[0, 1, 2, 3, 4, 6, 'W', 'Wd'].map((b) => (
          <button key={b} disabled={over} onClick={() => setBalls([...balls, b])}>{b}</button>
        ))}
      </div>
      <div className="demo-head">
        <button className="chip" disabled={!balls.length} onClick={() => setBalls(balls.slice(0, -1))}>Undo last ball</button>
        <button className="chip" disabled={!balls.length} onClick={() => setBalls([])}>Start again</button>
      </div>
    </div>
  )
}
