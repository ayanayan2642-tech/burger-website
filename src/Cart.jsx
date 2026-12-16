import { useEffect, useRef, useState } from 'react'
import { ALL, fmt } from './data'
import { BRAND, openWhatsApp } from './config'

export default function Cart({ open, onClose, cart, inc, dec, remove, clear }) {
  const [name, setName] = useState('')
  const [addr, setAddr] = useState('')
  const closeRef = useRef()
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    if (!open) return
    closeRef.current?.focus()
    const k = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = '' }
  }, [open, onClose])
  const lines = cart.map((c) => ({ ...ALL.find((p) => p.id === c.id), qty: c.qty }))
  const total = lines.reduce((s, l) => s + l.price * l.qty, 0)
  const checkout = () => {
    if (!lines.length) return
    const msg = [
      `🍔 *${BRAND} — New Order*`, '',
      ...lines.map((l, i) => `${i + 1}. ${l.name}\n    ${l.qty} x ${fmt(l.price)} = ${fmt(l.price * l.qty)}`),
      '', `*Total: ${fmt(total)}*`,
      name ? `Name: ${name}` : null, addr ? `Address: ${addr}` : null,
    ].filter((v) => v !== null).join('\n')
    openWhatsApp(msg)
  }
  return (
    <>
      <div className={'overlay' + (open ? ' show' : '')} onClick={onClose} />
      <aside className={'drawer' + (open ? ' open' : '')} aria-hidden={!open}>
        <header><h3>YOUR ORDER</h3><button ref={closeRef} className="x" onClick={onClose} aria-label="Close cart">✕</button></header>
        <div className="lines">
          {!lines.length && <p className="empty">Your cart is empty. Add something from the menu.</p>}
          {lines.map((l) => (
            <div className="line" key={l.id}>
              <span className="em">{l.emoji}</span>
              <div><b>{l.name}</b><small>{fmt(l.price)}</small></div>
              <div className="qty">
                <button onClick={() => dec(l.id)} aria-label="Decrease">−</button>
                <span>{l.qty}</span>
                <button onClick={() => inc(l.id)} aria-label="Increase">+</button>
              </div>
              <button className="rm" onClick={() => remove(l.id)} aria-label={`Remove ${l.name}`}>🗑</button>
            </div>
          ))}
        </div>
        <footer>
          <input placeholder="Your name (optional)" value={name} onChange={(e) => setName(e.target.value)} />
          <input placeholder="Delivery address (optional)" value={addr} onChange={(e) => setAddr(e.target.value)} />
          <div className="sub"><span>Subtotal</span><span>{fmt(total)}</span></div>
          <div className="tot"><span>Total</span><span>{fmt(total)}</span></div>
          <button className="btn full" disabled={!lines.length} onClick={checkout}>CHECKOUT ON WHATSAPP</button>
          {!!lines.length && <button className="link" onClick={clear}>Clear cart</button>}
        </footer>
      </aside>
    </>
  )
}
