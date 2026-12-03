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
  useEffect(() => {
    setToday(new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Brussels' }))
  }, [])
  const nights = today ? NIGHTS.filter(n => n.date >= today) : NIGHTS
  if (nights.length === 0) return null

  return (
    <div className="sk-box">
      <a href={FORM_URL} target="_blank" rel="noopener noreferrer nofollow sponsored" className="sk-head" aria-label="De Stoutr Penthouse: vraag je sleutel aan (opens in a new tab)">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/promos/stoutr-key.jpg" alt="" className="sk-key" width={46} height={100} loading="lazy" />
        <span className="sk-brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/promos/stoutr-penthouse-wordmark.jpg" alt="de stoutr penthouse" className="sk-wm" loading="lazy" />
          <span className="sk-tag"><strong>Your key</strong> · kies je zondag en vraag een sleutel aan</span>
        </span>
      </a>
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
      <style dangerouslySetInnerHTML={{ __html: `
        .sk-box{margin-top:10px;border-radius:14px;background:#fbf7f6;border:0.5px solid rgba(192,38,45,0.25);padding:1rem 1.25rem;display:grid;grid-template-columns:minmax(0,300px) minmax(0,1fr);gap:1rem 1.5rem;align-items:center;font-family:Montserrat,Poppins,var(--sans),sans-serif;color:#1d1d1f}
        .sk-head{display:flex;align-items:center;gap:12px;text-decoration:none;color:inherit;min-width:0}
        .sk-key{width:46px;height:auto;flex-shrink:0;border-radius:6px;mix-blend-mode:multiply}
        .sk-brand{display:flex;flex-direction:column;gap:6px;min-width:0}
        .sk-wm{width:100%;max-width:240px;height:auto;mix-blend-mode:multiply}
        .sk-tag{font-size:12px;color:#3a3a3c;line-height:1.35}.sk-tag strong{color:#c0262d;letter-spacing:.04em;text-transform:uppercase;font-size:11px}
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
          .sk-box{grid-template-columns:1fr;padding:.8rem .8rem;gap:.7rem}
          .sk-key{width:34px}.sk-wm{max-width:200px}
          .sk-list{grid-template-columns:repeat(2,minmax(0,1fr))}
          .sk-n{padding:7px 8px}.sk-d,.sk-p{font-size:11px}.sk-t{font-size:10.5px}.sk-go{font-size:12px}.sk-go-l{display:none}
        }
      ` }} />
    </div>
  )
}
