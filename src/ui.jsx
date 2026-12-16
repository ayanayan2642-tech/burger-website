import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { S } from './state'

export function Mag({ as: T = 'button', children, ...p }) {
  const r = useRef()
  const mv = (e) => {
    const b = r.current.getBoundingClientRect()
    gsap.to(r.current, { x: (e.clientX - b.left - b.width / 2) * 0.3, y: (e.clientY - b.top - b.height / 2) * 0.3, duration: 0.3 })
  }
  const lv = () => gsap.to(r.current, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1,.4)' })
  return <T ref={r} onMouseMove={mv} onMouseLeave={lv} {...p}>{children}</T>
}

export function Cursor() {
  const d = useRef(), r = useRef()
  useEffect(() => {
    const fine = window.matchMedia('(pointer:fine)').matches
    let xd, yd, xr, yr
    if (fine) {
      document.body.classList.add('cur')
      xd = gsap.quickTo(d.current, 'x', { duration: 0.05 }); yd = gsap.quickTo(d.current, 'y', { duration: 0.05 })
      xr = gsap.quickTo(r.current, 'x', { duration: 0.4 }); yr = gsap.quickTo(r.current, 'y', { duration: 0.4 })
    }
    const mv = (e) => {
      S.mx = e.clientX / window.innerWidth - 0.5
      S.my = e.clientY / window.innerHeight - 0.5
      if (fine) { xd(e.clientX); yd(e.clientY); xr(e.clientX); yr(e.clientY) }
    }
    const ov = (e) => fine && r.current.classList.toggle('big', !!e.target.closest('button,a,input,textarea'))
    window.addEventListener('mousemove', mv)
    window.addEventListener('mouseover', ov)
    return () => { window.removeEventListener('mousemove', mv); window.removeEventListener('mouseover', ov); document.body.classList.remove('cur') }
  }, [])
  return <><div ref={d} className="cur-dot" /><div ref={r} className="cur-ring" /></>
}

export const Loader = ({ done }) => (
  <div className={'loader' + (done ? ' out' : '')}>
    <div className="lb">🍔</div>
    <h2>BURGER KINGDOM</h2>
    <div className="bar"><i /></div>
  </div>
)
