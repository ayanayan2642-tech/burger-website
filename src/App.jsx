import { useCallback, useEffect, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Scene from './Scene'
import Cart from './Cart'
import { Cursor, Mag, Loader } from './ui'
import { MENU, DEALS, ALL, fmt } from './data'
import { BRAND, CONTACT, openWhatsApp } from './config'
import { S } from './state'

gsap.registerPlugin(ScrollTrigger)
const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
const NAV = [['story', 'Story'], ['menu', 'Menu'], ['offers', 'Offers'], ['reviews', 'Reviews'], ['contact', 'Contact']]
const REVIEWS = [
  ['Hamza R.', 'The Royal Smash is the best burger I have had in Karachi. Juicy, messy, perfect.'],
  ['Sana K.', 'Firebird Chicken has real heat and real crunch. Delivery was quick and still hot.'],
  ['Bilal A.', 'Truffle Melt is rich without being heavy. Ordering on WhatsApp took under a minute.'],
]
const EXPERIENCE = [
  ['🔥', 'Open kitchen', 'Watch every patty hit the grill.'],
  ['🥩', 'Fresh beef, never frozen', 'Ground in-house, every morning.'],
  ['🛋️', 'Lounge seating', 'Low light, deep booths, loud flavour.'],
  ['🛵', 'Fast delivery', 'Packed hot, at your door quickly.'],
]

const Card = ({ p, add }) => (
  <article className="card">
    <div className="vis"><span>{p.emoji}</span></div>
    <h3>{p.name}</h3>
    <p>{p.desc}</p>
    <div className="row"><b>{fmt(p.price)}</b><Mag className="btn sm" onClick={() => add(p.id)}>Add to Cart</Mag></div>
  </article>
)

export default function App() {
  const [ready, setReady] = useState(false)
  const [cart, setCart] = useState(() => {
    try { return (JSON.parse(localStorage.getItem('bk-cart')) || []).filter((c) => ALL.some((p) => p.id === c.id) && c.qty > 0) } catch { return [] }
  })
  const [active, setActive] = useState('home')
  const [open, setOpen] = useState(false)
  const [menu, setMenu] = useState(false)
  const [exp, setExp] = useState(false)
  const [solid, setSolid] = useState(false)
  const [toast, setToast] = useState({ m: '', show: false, k: 0 })
  const [form, setForm] = useState({ name: '', msg: '' })

  const add = (id) => {
    setCart((c) => (c.find((x) => x.id === id) ? c.map((x) => (x.id === id ? { ...x, qty: x.qty + 1 } : x)) : [...c, { id, qty: 1 }]))
    setToast((t) => ({ m: `${ALL.find((p) => p.id === id).name} added`, show: true, k: t.k + 1 }))
  }
  const inc = (id) => setCart((c) => c.map((x) => (x.id === id ? { ...x, qty: x.qty + 1 } : x)))
  const dec = (id) => setCart((c) => c.flatMap((x) => (x.id === id ? (x.qty > 1 ? [{ ...x, qty: x.qty - 1 }] : []) : [x])))
  const remove = (id) => setCart((c) => c.filter((x) => x.id !== id))
  const count = cart.reduce((s, c) => s + c.qty, 0)
  const nav = (id) => { setMenu(false); go(id) }

  const explode = () => {
    gsap.to(S, { explode: exp ? 0 : 1, duration: 1.4, ease: 'power3.inOut' })
    setExp(!exp)
  }
  const sendContact = (e) => {
    e.preventDefault()
    const text = `Hello ${BRAND}!\nName: ${form.name}\n${form.msg}`
    openWhatsApp(text)
    setForm({ name: '', msg: '' })
    setToast((t) => ({ m: 'Opening WhatsApp…', show: true, k: t.k + 1 }))
  }

  useEffect(() => {
    if (!toast.k) return
    const t = setTimeout(() => setToast((x) => ({ ...x, show: false })), 1700)
    return () => clearTimeout(t)
  }, [toast.k])
  useEffect(() => { try { localStorage.setItem('bk-cart', JSON.stringify(cart)) } catch { /* storage unavailable */ } }, [cart])
  const closeCart = useCallback(() => setOpen(false), [])
  useEffect(() => { const t = setTimeout(() => setReady(true), 2200); return () => clearTimeout(t) }, [])

  useEffect(() => {
    if (!ready) return
    const ctx = gsap.context(() => {
      gsap.from('.ln > span', { yPercent: 110, duration: 1.2, stagger: 0.2, ease: 'power4.out' })
      gsap.from('.hero-in', { opacity: 0, y: 30, duration: 1, stagger: 0.15, delay: 0.6 })
      gsap.utils.toArray('.reveal').forEach((el) =>
        gsap.from(el, { y: 60, opacity: 0, duration: 1, ease: 'power3.out', clearProps: 'all', scrollTrigger: { trigger: el, start: 'top 88%' } }))
      gsap.utils.toArray('.stagger').forEach((el) =>
        gsap.from(el.children, { y: 70, opacity: 0, duration: 0.9, stagger: 0.12, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: el, start: 'top 85%' } }))
      gsap.utils.toArray('[data-speed]').forEach((el) =>
        gsap.to(el, { y: -el.dataset.speed * 260, ease: 'none', scrollTrigger: { trigger: el.parentElement, scrub: true, start: 'top bottom', end: 'bottom top' } }))
      ScrollTrigger.create({
        start: 0, end: 'max',
        onUpdate: (s) => {
          S.scroll = s.progress
          document.documentElement.style.setProperty('--hue', 24 + s.progress * 28)
          setSolid(window.scrollY > 60)
          let cur = 'home'
          for (const [id] of NAV) { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top < window.innerHeight * 0.4) cur = id }
          setActive(cur)
        },
      })
    })
    document.fonts?.ready.then(() => ScrollTrigger.refresh())
    return () => ctx.revert()
  }, [ready])

  return (
    <>
      <Loader done={ready} />
      <Cursor />
      <Scene />
      <div className="glow-orb" />

      <nav className={'nav' + (solid ? ' solid' : '')}>
        <a className="logo" href="#home" onClick={(e) => { e.preventDefault(); nav('home') }}>🍔 {BRAND}</a>
        <ul className={menu ? 'open' : ''}>
          {NAV.map(([id, l]) => <li key={id}><a className={active === id ? 'act' : ''} href={`#${id}`} onClick={(e) => { e.preventDefault(); nav(id) }}>{l}</a></li>)}
        </ul>
        <div className="nav-r">
          <button className="cartbtn" onClick={() => setOpen(true)} aria-label="Open cart">🛒<em key={count}>{count}</em></button>
          <button className="burg" onClick={() => setMenu(!menu)} aria-label="Menu">{menu ? '✕' : '☰'}</button>
        </div>
      </nav>

      <main>
        <section id="home" className="hero">
          <div className="hero-txt">
            <p className="eyebrow hero-in">Premium fast food, Karachi</p>
            <h1>
              <span className="ln"><span>NOT JUST A BURGER.</span></span>
              <span className="ln"><span className="glow">A ROYAL EXPERIENCE.</span></span>
            </h1>
            <p className="subt hero-in">Big Flavour. Real Ingredients. Zero Compromises.</p>
            <div className="btns hero-in">
              <Mag className="btn" onClick={() => go('menu')}>EXPLORE MENU</Mag>
              <Mag className="btn ghost" onClick={() => setOpen(true)}>ORDER NOW</Mag>
            </div>
          </div>
          <Mag className="btn explode hero-in" onClick={explode}>{exp ? 'ASSEMBLE BURGER' : 'EXPLODE BURGER'}</Mag>
        </section>

        <section id="story" className="story">
          <div className="orb" data-speed="0.6" />
          <div className="split">
            <div className="reveal">
              <h2>OUR STORY</h2>
              <p>We started with one question: why does fast food have to be forgettable? Every Burger Kingdom patty is ground in-house from fresh beef, smashed on a screaming-hot grill and stacked on brioche baked the same morning.</p>
              <p>No shortcuts, no frozen filler. Just the kind of burger you remember the next day.</p>
            </div>
            <div className="stats stagger">
              <div><b>50K+</b><span>burgers served</span></div>
              <div><b>4.9★</b><span>average rating</span></div>
              <div><b>100%</b><span>fresh beef</span></div>
            </div>
          </div>
        </section>

        <section id="menu">
          <h2 className="reveal">THE MENU</h2>
          <p className="lead reveal">Six royal favourites. Tap to add, check out on WhatsApp.</p>
          <div className="grid stagger">{MENU.map((p) => <Card key={p.id} p={p} add={add} />)}</div>
        </section>

        <section id="best">
          <h2 className="reveal">BEST SELLERS</h2>
          <div className="best stagger">
            {MENU.filter((p) => p.best).map((p, i) => (
              <div className="brow" key={p.id}>
                <span className="rank">{i + 1}</span>
                <span className="em">{p.emoji}</span>
                <div><h3>{p.name}</h3><p>{p.desc}</p></div>
                <b>{fmt(p.price)}</b>
                <Mag className="btn sm" onClick={() => add(p.id)}>Add</Mag>
              </div>
            ))}
          </div>
        </section>

        <section id="offers">
          <h2 className="reveal">SPECIAL OFFERS</h2>
          <div className="grid three stagger">
            {DEALS.map((d) => (
              <article className="card deal" key={d.id}>
                <div className="vis"><span>{d.emoji}</span></div>
                <h3>{d.name}</h3>
                <p>{d.desc}</p>
                <div className="row"><span><b>{fmt(d.price)}</b> <s>{fmt(d.was)}</s></span><Mag className="btn sm" onClick={() => add(d.id)}>Grab deal</Mag></div>
              </article>
            ))}
          </div>
        </section>

        <section id="reviews">
          <h2 className="reveal">WHAT GUESTS SAY</h2>
          <div className="grid three stagger">
            {REVIEWS.map(([n, t]) => (
              <blockquote className="card glass" key={n}><div className="stars">★★★★★</div><p>“{t}”</p><cite>{n}</cite></blockquote>
            ))}
          </div>
        </section>

        <section id="experience">
          <h2 className="reveal">THE RESTAURANT EXPERIENCE</h2>
          <div className="grid four stagger">
            {EXPERIENCE.map(([e, t, d]) => (
              <div className="card glass" key={t}><div className="em big">{e}</div><h3>{t}</h3><p>{d}</p></div>
            ))}
          </div>
        </section>

        <section id="contact">
          <div className="split">
            <div className="reveal">
              <h2>FIND US</h2>
              <p>{CONTACT.address}</p>
              <p>{CONTACT.hours}</p>
              <p><a href={`tel:${CONTACT.tel}`}>{CONTACT.phone}</a></p>
            </div>
            <form className="form reveal" onSubmit={sendContact}>
              <input required placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <textarea required rows="4" placeholder="Your message" value={form.msg} onChange={(e) => setForm({ ...form, msg: e.target.value })} />
              <Mag className="btn" type="submit">SEND ON WHATSAPP</Mag>
            </form>
          </div>
        </section>
      </main>

      <footer className="foot">
        <div className="logo">🍔 {BRAND}</div>
        <ul>{NAV.map(([id, l]) => <li key={id}><a href={`#${id}`} onClick={(e) => { e.preventDefault(); go(id) }}>{l}</a></li>)}</ul>
        <p>© {new Date().getFullYear()} {BRAND}. All rights reserved.</p>
      </footer>

      <Cart open={open} onClose={closeCart} cart={cart} inc={inc} dec={dec} remove={remove} clear={() => setCart([])} />
      <div className={'toast' + (toast.show ? ' show' : '')} role="status">✓ {toast.m}</div>
    </>
  )
}
