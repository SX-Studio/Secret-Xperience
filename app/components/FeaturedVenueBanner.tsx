'use client'

import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import { FEATURED_VENUES } from '../data/featuredVenues'
import AutoPlayVideo from './AutoPlayVideo'

// Premium banner for a featured venue (app/data/featuredVenues.ts). Opens the
// venue's own page at /venues/<slug>. Typographic on purpose: it needs no photo,
// and shows the venue's first photo only once one has been supplied.
// Without a slug it renders one banner per featured venue, in the order of the data file.
export default function FeaturedVenueBanner({ slug, portalTo, compact }: { slug?: string; portalTo?: string; compact?: boolean }) {
  if (!slug) return <>{FEATURED_VENUES.map(x => <OneBanner key={x.slug} slug={x.slug} portalTo={portalTo} compact={compact} />)}</>
  return <OneBanner slug={slug} portalTo={portalTo} compact={compact} />
}

function OneBanner({ slug, portalTo, compact }: { slug: string; portalTo?: string; compact?: boolean }) {
  const v = FEATURED_VENUES.find(x => x.slug === slug)
  const [mountEl, setMountEl] = useState<HTMLElement | null>(null)

  useEffect(() => {
    if (portalTo) setMountEl(document.getElementById(portalTo))
  }, [portalTo])

  if (!v) return null
  const [first, ...tail] = v.name.split(' ')
  const photo = v.photos[0]?.src
  const today = v.themeDays.find(t => t.day === ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][new Date().getDay()])

  const reel = v.reel
  const renderArt = (children: React.ReactNode) => reel
    ? <a href={reel} target="_blank" rel="noopener noreferrer nofollow sponsored" className={`fvb-art fvb-reel${photo ? ' has-photo' : ''}`} aria-label={`Watch the ${v.name} reel on Instagram (opens in a new tab)`}>{children}</a>
    : <Link href={`/venues/${v.slug}`} className={`fvb-art${photo ? ' has-photo' : ''}`} tabIndex={-1} aria-hidden="true">{children}</Link>

  const video = v.promoVideo

  const banner = (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        .fvb{position:relative;display:grid;grid-template-columns:minmax(150px,30%) 1fr;overflow:hidden;border-radius:18px;text-decoration:none;color:#f4ecdc;
          background:#0b0906;border:1px solid rgba(214,168,78,.55);box-shadow:0 14px 44px rgba(0,0,0,.5),inset 0 0 0 1px rgba(214,168,78,.12);
          margin:${compact ? '0 0 1.25rem' : '1.25rem 0 1.5rem'};min-height:${compact ? 150 : 190}px;transition:border-color .2s,transform .2s,box-shadow .2s}
        .fvb:hover{border-color:#e8c97a;transform:translateY(-2px);box-shadow:0 20px 54px rgba(0,0,0,.6),0 0 0 1px rgba(232,201,122,.25)}
        .fvb-art:focus-visible,.fvb-body:focus-visible{outline:2px solid #e8c97a;outline-offset:-3px}
        .fvb-art{flex-direction:column;gap:12px;text-decoration:none}
        .fvb-play{position:relative;display:inline-flex;align-items:center;gap:7px;padding:8px 15px;border-radius:999px;background:rgba(8,6,4,.72);border:1px solid rgba(232,201,122,.7);color:#f4ecdc;font:600 12px/1 Poppins,sans-serif;letter-spacing:.03em}
        .fvb-play i{color:#e8c97a;font-size:13px}
        .fvb-reel:hover .fvb-play{background:#e8c97a;color:#1a1206}.fvb-reel:hover .fvb-play i{color:#1a1206}
        .fvb-art{position:relative;display:flex;align-items:center;justify-content:center;overflow:hidden;
          background:radial-gradient(circle at 30% 25%,rgba(214,168,78,.34),transparent 60%),radial-gradient(circle at 80% 90%,rgba(120,40,90,.45),transparent 62%),#120d08}
        .fvb-art img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
        .fvb-art.has-photo{justify-content:flex-end;padding-bottom:14px}
        .fvb-art.has-photo::after{content:'';position:absolute;inset:0;background:linear-gradient(to bottom,transparent 45%,rgba(8,6,4,.7))}
        .fvb-art.has-photo .fvb-play{z-index:1}
        .fvb-vid{padding:0!important;background:#000}
        .fvb-big{grid-template-columns:minmax(0,58%) 1fr}
        .fvb-big .fvb-vid{aspect-ratio:16/9;min-height:0}
        .fvb-vid video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
        .fvb-reel2{position:absolute;right:14px;bottom:14px;text-decoration:none;z-index:2}
        .fvb-reel2:hover{background:#e8c97a;color:#1a1206}.fvb-reel2:hover i{color:#1a1206}
        .fvb-mono{position:relative;font:italic 500 clamp(40px,7vw,70px)/1 'Cormorant Garamond',serif;color:#e0b25a;text-shadow:0 4px 26px rgba(214,168,78,.45);letter-spacing:.01em;white-space:nowrap}
        .fvb-mono small{display:block;font:600 10px/1 Poppins,sans-serif;letter-spacing:.42em;text-transform:uppercase;color:#f4ecdc;opacity:.85;margin-bottom:8px;font-style:normal;text-align:center}
        .fvb-shine{position:absolute;inset:0;background:linear-gradient(105deg,transparent 35%,rgba(255,236,190,.16) 50%,transparent 65%);transform:translateX(-120%);animation:fvbShine 5.5s ease-in-out infinite}
        @keyframes fvbShine{0%,60%{transform:translateX(-120%)}100%{transform:translateX(120%)}}
        .fvb-body{text-decoration:none;color:inherit;display:flex;flex-direction:column;justify-content:center;gap:8px;padding:${compact ? '1.1rem 1.4rem' : '1.5rem 1.8rem'};min-width:0}
        .fvb-eyebrow{font:700 10px/1 Poppins,sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#e0b25a}
        .fvb-name{font:400 ${compact ? 'clamp(22px,3vw,28px)' : 'clamp(26px,3.6vw,36px)'}/1.08 'Cormorant Garamond',serif;color:#fff}
        .fvb-tag{font:italic 400 15px/1.35 'Cormorant Garamond',serif;color:rgba(244,236,220,.78)}
        .fvb-meta{display:flex;flex-wrap:wrap;gap:6px 14px;font:400 12.5px/1.4 Poppins,sans-serif;color:rgba(244,236,220,.72)}
        .fvb-meta i{color:#e0b25a;margin-right:4px}
        .fvb-cta{align-self:flex-start;margin-top:4px;padding:9px 18px;border-radius:999px;background:linear-gradient(90deg,#c99a3f,#e8c97a);color:#1a1206;font:700 12.5px/1 Poppins,sans-serif;letter-spacing:.03em}
        @media(max-width:560px){.fvb{grid-template-columns:1fr}.fvb-art{min-height:190px;padding:18px 0}.fvb-vid{min-height:0;aspect-ratio:16/9}.fvb-big{grid-template-columns:1fr}.fvb-big .fvb-vid{aspect-ratio:4/5}.fvb-body{padding:1.1rem 1.2rem 1.3rem}}
        @media(prefers-reduced-motion:reduce){.fvb,.fvb-shine{animation:none;transition:none}.fvb:hover{transform:none}}
      ` }} />
      <div className={`fvb${video && !compact ? ' fvb-big' : ''}`}>
        {video ? (
          <div className="fvb-art fvb-vid">
            <AutoPlayVideo src={video.src} poster={video.poster} label={`${v.name} promo video`} />
          </div>
        ) : (<>
        {renderArt(<>
          {photo
            // eslint-disable-next-line @next/next/no-img-element
            ? <img src={photo} alt="" loading="lazy" />
            : <span className="fvb-mono" translate="no">{tail.length > 0 && <small>{first}</small>}{tail.length ? tail.join(' ') : first}</span>}
          <span className="fvb-shine" aria-hidden="true" />
          {v.reel && <span className="fvb-play"><i className="ti ti-player-play-filled" aria-hidden="true" /> Watch the reel <i className="ti ti-brand-instagram" aria-hidden="true" /></span>}
        </>)}
        </>)}
        <Link href={`/venues/${v.slug}`} className="fvb-body" aria-label={`${v.name} — featured venue in ${v.city}`}>
          <span className="fvb-eyebrow">✦ Featured venue · 18+</span>
          <span className="fvb-name" translate="no">{v.name}</span>
          <span className="fvb-tag">{v.tagline}</span>
          <span className="fvb-meta">
            <span><i className="ti ti-map-pin" aria-hidden="true" />{v.city}, {v.country}</span>
            <span><i className="ti ti-clock" aria-hidden="true" />Daily from 11:00</span>
            {today && <span><i className="ti ti-sparkles" aria-hidden="true" />Today: {today.title}</span>}
          </span>
          <span className="fvb-cta">Discover the club →</span>
        </Link>
        {video && v.reel && <a href={v.reel} target="_blank" rel="noopener noreferrer nofollow sponsored" className="fvb-play fvb-reel2" aria-label={`Watch the ${v.name} reel on Instagram (opens in a new tab)`}><i className="ti ti-brand-instagram" aria-hidden="true" /> Reel</a>}
      </div>
    </>
  )

  if (portalTo) return mountEl ? createPortal(banner, mountEl) : null
  return banner
}
