'use client'

import { useEffect, useState } from 'react'

// "Your key" strip under the Stoutr banner (owner 2026-12-03). Dates, titles and
// prices copied from destoutrpenthouse.be; its request form has no per-date link,
// so every date opens the form section, where the date is picked.
const FORM_URL = 'https://www.destoutrpenthouse.be/#avonden'

const NIGHTS = [
  { date: '2026-12-06', title: 'Stoute zondag', price: 250 },
  { date: '2026-12-13', title: 'Stoute zondag', price: 250 },
  { date: '2026-12-20', title: 'Lingerie Special', price: 350 },
  { date: '2027-01-03', title: 'Stoute zondag', price: 250 },
  { date: '2027-01-10', title: 'Stoute zondag', price: 250 },
  { date: '2027-01-17', title: 'Topless Special', price: 350 },
  { date: '2027-01-24', title: 'Stoute zondag', price: 250 },
  { date: '2027-01-31', title: 'Stoute zondag', price: 250 },
]

const fmt = (d: string) =>
  new Date(d + 'T12:00:00').toLocaleDateString('nl-BE', { day: 'numeric', month: 'short', year: 'numeric' })

export default function StoutrKeys() {
  // Past nights are dropped after mount, so server and client render the same HTML.
  const [today, setToday] = useState<string | null>(null)
  // The key opens the dates; it does not toggle, so a double click leaves them open.
  const [open, setOpen] = useState(false)
  useEffect(() => {
    setToday(new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Brussels' }))
  }, [])
  const nights = today ? NIGHTS.filter(n => n.date >= today) : NIGHTS
  if (nights.length === 0) return null

  return (
    <div className="sk-box">
      <div className="sk-bar">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/promos/stoutr-penthouse-wordmark.jpg" alt="de stoutr penthouse" className="sk-wm" loading="lazy" />
        <button type="button" className="sk-keybtn" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="sk-dates" title="Buy your key: kies je zondag" aria-label="Buy your key: kies je zondag">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/promos/stoutr-key-gold.png" alt="" className="sk-key" width={224} height={498} loading="lazy" />
          <span className="sk-buy">Buy<small>your key</small></span>
        </button>
      </div>
      {open && (
      <div id="sk-dates" className="sk-drop">
      <div className="sk-droph"><span>Kies je zondag en vraag een sleutel aan</span><button type="button" className="sk-close" onClick={() => setOpen(false)} aria-label="Sluit de datums">×</button></div>
      <ul className="sk-list">
        {nights.map(n => (
          <li key={n.date}>
            <a href={FORM_URL} target="_blank" rel="noopener noreferrer nofollow sponsored" className={n.price > 250 ? 'sk-n sk-sp' : 'sk-n'}>
              <span className="sk-d">{fmt(n.date)}</span>
              <span className="sk-p">€{n.price}</span>
              <span className="sk-t">{n.title}</span>
              <span className="sk-go"><span className="sk-go-l">Aanvragen </span>→</span>
            </a>
          </li>
        ))}
      </ul>
      </div>
      )}
      <style dangerouslySetInnerHTML={{ __html: `
        .sk-box{margin-top:10px;border-radius:14px;background:#fff;border:0.5px solid rgba(192,38,45,0.25);padding:.5rem 1.5rem;font-family:Montserrat,Poppins,var(--sans),sans-serif;color:#1d1d1f}
        .sk-bar{display:flex;align-items:center;justify-content:center;gap:clamp(1rem,3vw,2.5rem)}
        .sk-wm{width:min(640px,68%);min-width:0;height:auto;mix-blend-mode:multiply}
        .sk-keybtn{flex-shrink:0;display:flex;align-items:center;gap:12px;padding:8px 18px 8px 12px;border:1px solid #c5a05a;border-radius:10px;background:linear-gradient(180deg,#fffdf7,#fbf3e2);box-shadow:inset 0 0 0 3px #fff,inset 0 0 0 4px rgba(197,160,90,0.45);cursor:pointer;font:inherit;color:#1d1d1f;transition:box-shadow .2s,transform .2s}
        .sk-keybtn:hover{box-shadow:inset 0 0 0 3px #fff,inset 0 0 0 4px #c5a05a,0 6px 18px rgba(197,160,90,0.35);transform:translateY(-1px)}
        .sk-buy{display:flex;flex-direction:column;align-items:center;font-size:17px;font-weight:700;letter-spacing:.22em;text-transform:uppercase;color:#a07a32;line-height:1.1;padding-left:.22em}
        .sk-buy small{font-size:9.5px;font-weight:600;letter-spacing:.18em;color:#6e6e73;margin-top:3px}
        .sk-keybtn:focus-visible{outline:2px solid #b3262b;outline-offset:3px}
        .sk-key{height:74px;width:auto;transition:transform .3s}
        .sk-keybtn:hover .sk-key{transform:rotate(-12deg) scale(1.06)}
        @media (prefers-reduced-motion:reduce){.sk-key{transition:none}}
        .sk-drop{margin-top:1rem;border-top:0.5px solid rgba(192,38,45,0.25);padding-top:.9rem}
        .sk-droph{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:.7rem;font-size:12px;color:#3a3a3c;letter-spacing:.04em}
        .sk-close{width:30px;height:30px;border:0.5px solid rgba(0,0,0,.2);border-radius:50%;background:#fff;font-size:18px;line-height:1;cursor:pointer;color:#1d1d1f}
        .sk-list{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(190px,100%),1fr));gap:6px}
        .sk-n{display:grid;grid-template-columns:1fr auto;gap:1px 8px;padding:8px 10px;border-radius:8px;border:0.5px solid rgba(192,38,45,0.3);background:#fff;text-decoration:none;color:#1d1d1f;transition:border-color .15s,background .15s}
        .sk-n:hover{border-color:#c0262d;background:#fff4f3}
        .sk-d{font-size:12px;font-weight:600;white-space:nowrap}
        .sk-p{font-size:12px;font-weight:700;color:#c0262d;text-align:right}
        .sk-t{font-size:11.5px;color:#3a3a3c;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .sk-go{font-size:10.5px;font-weight:600;color:#c0262d;text-align:right;white-space:nowrap}
        .sk-sp{background:#1d1d1f;color:#fff;border-color:#1d1d1f}.sk-sp .sk-t{color:#d9d9dc}.sk-sp .sk-p,.sk-sp .sk-go{color:#ff6b70}
        .sk-sp:hover{background:#2c2c2e}
        @media (max-width:640px){
          .sk-box{padding:.4rem .8rem}
          .sk-bar{gap:.6rem}.sk-wm{width:auto;flex:1 1 0;max-width:64%}
          .sk-keybtn{gap:6px;padding:6px 10px 6px 7px}.sk-key{height:52px}.sk-buy{font-size:12px;letter-spacing:.16em}.sk-buy small{font-size:7.5px;letter-spacing:.1em}
          .sk-list{grid-template-columns:repeat(2,minmax(0,1fr))}
          .sk-n{padding:7px 8px}.sk-d,.sk-p{font-size:11px}.sk-t{font-size:10.5px}.sk-go{font-size:12px}.sk-go-l{display:none}
        }
      ` }} />
    </div>
  )
}
