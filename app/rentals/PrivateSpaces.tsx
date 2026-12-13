'use client'

import { useMemo, useState } from 'react'
import { PRIVATE_SPACES, type PrivateSpace } from '../data/privateSpaces'

const COUNTRY: Record<string, { label: string; flag: string }> = {
  BE: { label: 'Belgium', flag: '🇧🇪' },
  NL: { label: 'Netherlands', flag: '🇳🇱' },
  FR: { label: 'France', flag: '🇫🇷' },
  DE: { label: 'Germany', flag: '🇩🇪' },
}

const CSS = `
.psp-chips{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 1.25rem}
.psp-chip{height:34px;padding:0 14px;border-radius:999px;border:0.5px solid var(--b2);background:transparent;color:var(--t2);font:500 12.5px var(--sans);cursor:pointer}
.psp-chip.on{background:rgba(197,160,90,0.14);border-color:rgba(197,160,90,0.55);color:var(--gold)}
.psp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(270px,100%),1fr));gap:14px}
.psp-card{background:var(--bg1);border:0.5px solid var(--b);border-radius:14px;overflow:hidden;display:flex;flex-direction:column;transition:transform .2s,border-color .2s}
.psp-card:hover{transform:translateY(-3px);border-color:var(--b3)}
.psp-img{position:relative;aspect-ratio:3/2;background:var(--bg2);overflow:hidden}
.psp-img img{width:100%;height:100%;object-fit:cover;display:block}
.psp-kind{position:absolute;top:10px;left:10px;padding:3px 9px;border-radius:999px;background:rgba(0,0,0,0.55);backdrop-filter:blur(6px);color:#f0e9e0;font:600 10px var(--sans);letter-spacing:.06em;text-transform:uppercase}
.psp-body{padding:12px 14px 14px;display:flex;flex-direction:column;gap:8px;flex:1}
.psp-loc{font:500 11.5px var(--sans);color:var(--t3)}
.psp-name{font-family:var(--serif);font-size:21px;color:var(--t);line-height:1.15}
.psp-blurb{font:400 12.5px/1.6 var(--sans);color:var(--t2);margin:0}
.psp-feat{display:flex;flex-wrap:wrap;gap:5px}
.psp-feat span{font:500 10.5px var(--sans);color:var(--t2);border:0.5px solid var(--b2);border-radius:999px;padding:3px 9px}
.psp-price{font:600 12.5px var(--sans);color:var(--gold)}
.psp-ctas{display:flex;gap:8px;margin-top:auto;padding-top:4px}
.psp-btn{flex:1;display:inline-flex;align-items:center;justify-content:center;gap:6px;height:36px;border-radius:10px;font:600 12.5px var(--sans);text-decoration:none}
.psp-go{background:linear-gradient(135deg,var(--gold),var(--goldd));color:#0a0a0a}
.psp-ig{border:0.5px solid var(--b2);color:var(--t2)}
.psp-note{font:400 11px var(--sans);color:var(--t3);margin:1rem 0 0}
`

function Card({ s }: { s: PrivateSpace }) {
  const c = s.country ? COUNTRY[s.country] : null
  const where = [s.city, s.region].filter(Boolean).join(' · ')
  return (
    <article className="psp-card">
      <div className="psp-img">
        <img src={`/spaces/${s.slug}.webp`} alt={s.name} loading="lazy" />
        <span className="psp-kind">{s.kind}</span>
      </div>
      <div className="psp-body">
        <div className="psp-loc">{c ? `${c.flag} ${where ? where + ' · ' : ''}${c.label}` : (where || 'Location on request')}</div>
        <div className="psp-name" translate="no">{s.name}</div>
        <p className="psp-blurb">{s.blurb}</p>
        <div className="psp-feat">{s.features.map((f) => <span key={f}>{f}</span>)}</div>
        {s.price && <div className="psp-price">{s.price}</div>}
        <div className="psp-ctas">
          {s.url && <a className="psp-btn psp-go" href={s.url} target="_blank" rel="noopener noreferrer nofollow">Book / visit ↗</a>}
          {s.instagram && <a className="psp-btn psp-ig" href={`https://www.instagram.com/${s.instagram}/`} target="_blank" rel="noopener noreferrer nofollow">Instagram</a>}
        </div>
      </div>
    </article>
  )
}

export default function PrivateSpaces() {
  const [country, setCountry] = useState<string>('all')
  const counts = useMemo(() => {
    const m: Record<string, number> = {}
    for (const s of PRIVATE_SPACES) { const k = s.country || 'other'; m[k] = (m[k] || 0) + 1 }
    return m
  }, [])
  const shown = PRIVATE_SPACES.filter((s) => country === 'all' || (s.country || 'other') === country)
  const chips = [
    ['all', `All · ${PRIVATE_SPACES.length}`],
    ...(['BE', 'NL', 'FR', 'DE'] as const).filter((k) => counts[k]).map((k) => [k, `${COUNTRY[k].flag} ${COUNTRY[k].label} · ${counts[k]}`]),
    ...(counts.other ? [['other', `Other · ${counts.other}`]] : []),
  ]
  return (
    <section aria-label="Private spas and love rooms" style={{ marginBottom: '3rem' }}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <p style={{ fontSize: 10, letterSpacing: '.18em', textTransform: 'uppercase', color: 'var(--gold)', margin: '0 0 6px', fontWeight: 700 }}>✦ Private spas &amp; love rooms</p>
      <h2 style={{ fontFamily: 'var(--serif)', fontSize: 'clamp(22px,3vw,30px)', fontWeight: 400, margin: '0 0 6px' }}>Book a space <em style={{ color: 'var(--gold)' }}>just for two</em></h2>
      <p style={{ fontSize: 13, color: 'var(--t2)', margin: '0 0 1rem', maxWidth: 560, lineHeight: 1.6 }}>Private spas, love rooms and suites in Belgium, the Netherlands, France and Germany. You book directly with the venue.</p>
      <div className="psp-chips">
        {chips.map(([k, label]) => (
          <button key={k} type="button" className={`psp-chip${country === k ? ' on' : ''}`} onClick={() => setCountry(k)}>{label}</button>
        ))}
      </div>
      <div className="psp-grid">{shown.map((s) => <Card key={s.slug} s={s} />)}</div>
      <p className="psp-note">Details and prices are taken from each venue&apos;s own website or posts and can change — check with the venue when you book.</p>
    </section>
  )
}
