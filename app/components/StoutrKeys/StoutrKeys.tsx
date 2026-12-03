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
        <button type="button" className="sk-keybtn" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="sk-dates" title="Your key: kies je zondag">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/promos/stoutr-key.png" alt="Your key" className="sk-key" loading="lazy" />
          <span className="sk-keylbl">Your key</span>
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
        .sk-box{margin-top:10px;border-radius:14px;background:#fff;border:0.5px solid rgba(192,38,45,0.25);padding:1rem 1.5rem;font-family:Montserrat,Poppins,var(--sans),sans-serif;color:#1d1d1f}
        .sk-bar{display:flex;align-items:center;justify-content:space-between;gap:1.5rem}
        .sk-wm{width:min(560px,62%);height:auto;mix-blend-mode:multiply}
        .sk-keybtn{flex-shrink:0;display:flex;align-items:center;gap:14px;padding:12px 28px;border:2px solid #b3262b;background:#fff;cursor:pointer;font:inherit;color:#1d1d1f;transition:background .15s}
        .sk-keybtn:hover{background:#fff4f3}.sk-keybtn:focus-visible{outline:2px solid #b3262b;outline-offset:3px}
        .sk-key{width:34px;height:auto;transition:transform .3s}
        .sk-keybtn:hover .sk-key{transform:rotate(-12deg)}
        .sk-keylbl{font-size:14px;letter-spacing:.3em;text-transform:uppercase;font-weight:500}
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
          .sk-box{padding:.8rem}
          .sk-bar{gap:.8rem}.sk-wm{width:55%}
          .sk-keybtn{padding:8px 12px;gap:8px}.sk-key{width:26px}.sk-keylbl{font-size:10px;letter-spacing:.2em}
          .sk-list{grid-template-columns:repeat(2,minmax(0,1fr))}
          .sk-n{padding:7px 8px}.sk-d,.sk-p{font-size:11px}.sk-t{font-size:10.5px}.sk-go{font-size:12px}.sk-go-l{display:none}
        }
      ` }} />
    </div>
  )
}
