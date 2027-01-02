'use client'

import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

// Ad frame for Content24 Marketplace, the owner's own group content box app.
// noreferrer on purpose: SX and Content24 stay separate sites (see CLAUDE.md), so the
// click carries no referrer. No store badges: the app opens in the browser.
const URL = 'https://content24market.space/'

export default function Content24Banner({ compact, portalTo }: { compact?: boolean; portalTo?: string }) {
  const [mountEl, setMountEl] = useState<HTMLElement | null>(null)
  useEffect(() => { if (portalTo) setMountEl(document.getElementById(portalTo)) }, [portalTo])
  if (portalTo) return mountEl ? createPortal(<Frame compact={compact} />, mountEl) : null
  return <Frame compact={compact} />
}

function Frame({ compact }: { compact?: boolean }) {
  return (
    <a href={URL} target="_blank" rel="noopener noreferrer" className="c24b" translate="no"
      aria-label="Content24 Marketplace, the 24 hour group content box (opens in a new tab)">
      <style dangerouslySetInnerHTML={{ __html: `
        .c24b{position:relative;display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:22px;overflow:hidden;text-decoration:none;color:#fff;
          margin:${compact ? '0 0 2.5rem' : '0'};padding:22px 26px;border-radius:18px;border:1px solid rgba(168,85,247,.5);
          background:radial-gradient(circle at 88% 120%,rgba(56,189,248,.35),transparent 55%),radial-gradient(circle at 8% -20%,rgba(217,70,239,.3),transparent 55%),linear-gradient(120deg,#070b24,#0d1440 55%,#0a0f30);
          box-shadow:0 14px 44px rgba(0,0,0,.5);transition:transform .2s,border-color .2s,box-shadow .2s}
        .c24b:hover{transform:translateY(-2px);border-color:#d946ef;box-shadow:0 20px 54px rgba(0,0,0,.6),0 0 0 1px rgba(217,70,239,.3)}
        .c24b:focus-visible{outline:2px solid #38bdf8;outline-offset:3px}
        .c24b-logo{width:92px;height:92px;flex:none;filter:drop-shadow(0 6px 18px rgba(56,189,248,.35))}
        .c24b-tag{display:inline-block;font:600 10px/1 Poppins,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#9fb4ff;border:1px solid rgba(159,180,255,.4);border-radius:999px;padding:5px 10px;margin-bottom:9px}
        .c24b-name{font:800 13px/1 Poppins,sans-serif;letter-spacing:.14em;color:#fff;margin-bottom:8px}
        .c24b-name b{color:#d946ef}
        .c24b h3{margin:0;font:800 clamp(20px,2.6vw,30px)/1.08 Poppins,sans-serif;letter-spacing:-.01em;text-transform:uppercase}
        .c24b h3 .p{color:#e24bf0}.c24b h3 .b{color:#2cc3f5}.c24b h3 .o{color:#ff8a3d}
        .c24b p{margin:9px 0 0;font:400 14px/1.5 Poppins,sans-serif;color:#cdd5f5;max-width:52ch}
        .c24b-cta{display:inline-flex;align-items:center;gap:8px;white-space:nowrap;padding:13px 22px;border-radius:999px;font:600 14px/1 Poppins,sans-serif;color:#fff;
          background:linear-gradient(90deg,#a855f7,#e24bf0);box-shadow:0 0 0 1px rgba(255,255,255,.25) inset,0 8px 24px rgba(217,70,239,.35)}
        @media(max-width:760px){
          .c24b{grid-template-columns:auto 1fr;gap:14px;padding:18px 16px}
          .c24b-logo{width:60px;height:60px}
          .c24b-cta{grid-column:1/-1;justify-content:center}
          .c24b p{font-size:13px}
        }
      ` }} />
      <img className="c24b-logo" src="/promos/content24-mark.webp" alt="" width={92} height={92} loading="lazy" />
      <div>
        <span className="c24b-tag">Our own app</span>
        <div className="c24b-name">CONTENT<b>24</b> MARKETPLACE</div>
        <h3>Content <span className="p">24 hour</span> <span className="b">group box.</span> <span className="o">Your world. Your content.</span></h3>
        <p>Exclusive content from creators in private groups. 24 hours access. No limits.</p>
      </div>
      <span className="c24b-cta">Open Content24 <i className="ti ti-arrow-up-right" aria-hidden="true" /></span>
    </a>
  )
}
