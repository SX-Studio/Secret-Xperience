'use client'

import { useEffect, useRef, useState } from 'react'

// Site-wide "Pride mode" — a floating toggle that drapes the whole site in a
// rainbow ribbon and spectral accents. Persisted in localStorage and applied
// pre-paint by the theme bootstrap in layout.tsx (class `pride-mode` on <html>),
// so this component only owns the button + the live toggle.
//
// The button can be moved out of the way: press and hold it for HOLD_MS, drag it,
// and let go. The spot is remembered per browser (localStorage.pridePos).
const HOLD_MS = 5000
const SLOP = 12   // px a finger may wobble during the hold without cancelling it
const EDGE = 8    // px kept free from the viewport edge

type Pos = { x: number; y: number }

function clamp(p: Pos, el: HTMLElement | null): Pos {
  const w = el?.offsetWidth || 130, h = el?.offsetHeight || 44
  return {
    x: Math.min(Math.max(EDGE, p.x), Math.max(EDGE, window.innerWidth - w - EDGE)),
    y: Math.min(Math.max(EDGE, p.y), Math.max(EDGE, window.innerHeight - h - EDGE)),
  }
}

export default function PrideMode() {
  const [on, setOn] = useState(false)
  const [burst, setBurst] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [pos, setPos] = useState<Pos | null>(null)   // null = default corner
  const [arming, setArming] = useState(false)        // finger is down, hold running
  const [dragging, setDragging] = useState(false)
  const btn = useRef<HTMLButtonElement>(null)
  const press = useRef<{ id: number; sx: number; sy: number; dx: number; dy: number; timer: number; drag: boolean } | null>(null)
  const skipClick = useRef(false)

  useEffect(() => {
    setOn(document.documentElement.classList.contains('pride-mode'))
    setHidden(window.location.pathname.startsWith('/controlekamer'))
    try {
      const p = JSON.parse(localStorage.pridePos || 'null')
      if (p && Number.isFinite(p.x) && Number.isFinite(p.y)) setPos(clamp(p, btn.current))
    } catch {}
    // Keep a moved button on screen when the window shrinks or the phone rotates.
    const fit = () => setPos(p => (p ? clamp(p, btn.current) : p))
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])

  const endPress = () => {
    const p = press.current
    if (!p) return
    window.clearTimeout(p.timer)
    press.current = null
    setArming(false)
    setDragging(false)
  }

  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 || press.current) return
    const el = e.currentTarget, r = el.getBoundingClientRect(), id = e.pointerId
    skipClick.current = false
    try { el.setPointerCapture(id) } catch {}
    const timer = window.setTimeout(() => {
      const p = press.current
      if (!p) return
      p.drag = true
      skipClick.current = true   // the release that ends a move must not toggle Pride mode
      setArming(false)
      setDragging(true)
      setPos(clamp({ x: r.left, y: r.top }, el))
      try { navigator.vibrate?.(30) } catch {}
    }, HOLD_MS)
    press.current = { id, sx: e.clientX, sy: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, timer, drag: false }
    setArming(true)
  }

  const onPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const p = press.current
    if (!p || e.pointerId !== p.id) return
    if (p.drag) { setPos(clamp({ x: e.clientX - p.dx, y: e.clientY - p.dy }, e.currentTarget)); return }
    // Moved away before the hold finished: not a hold, and not a tap either.
    if (Math.hypot(e.clientX - p.sx, e.clientY - p.sy) > SLOP) { skipClick.current = true; endPress() }
  }

  const onPointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    const p = press.current
    if (!p || e.pointerId !== p.id) return
    if (p.drag) {
      const next = clamp({ x: e.clientX - p.dx, y: e.clientY - p.dy }, e.currentTarget)
      setPos(next)
      try { localStorage.pridePos = JSON.stringify(next) } catch {}
    }
    endPress()
  }

  const toggle = () => {
    if (skipClick.current) { skipClick.current = false; return }
    const next = !on
    setOn(next)
    document.documentElement.classList.toggle('pride-mode', next)
    try { localStorage.prideMode = next ? 'on' : 'off' } catch {}
    if (next) { setBurst(true); setTimeout(() => setBurst(false), 1100) }
  }

  if (hidden) return null

  return (
    <>
      <button
        ref={btn}
        onClick={toggle}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={endPress}
        onContextMenu={(e) => e.preventDefault()}
        aria-pressed={on}
        title={(on ? 'Turn Pride mode off' : 'Turn Pride mode on') + ' · hold 5 seconds to move'}
        style={{
          position: 'fixed', zIndex: 9000,
          ...(pos ? { left: pos.x, top: pos.y } : { left: 16, bottom: 92 }),
          // A held finger must not scroll the page, select text or open the long-press menu.
          touchAction: 'none', userSelect: 'none', WebkitUserSelect: 'none', WebkitTouchCallout: 'none',
          overflow: 'hidden',
          height: 44, padding: '0 14px', borderRadius: 999,
          display: 'inline-flex', alignItems: 'center', gap: 8,
          border: on ? '1.5px solid transparent' : '1px solid rgba(255,255,255,0.18)',
          background: on
            ? 'linear-gradient(90deg,#e0507a,#e6a15a,#e6c07a,#3fd0c4,#6b8be0,#b96bd8)'
            : 'rgba(12,10,20,0.72)',
          color: on ? '#0a0710' : 'rgba(236,232,225,0.85)',
          font: '700 12.5px/1 Poppins, sans-serif', letterSpacing: '.02em',
          backdropFilter: 'blur(10px)',
          boxShadow: dragging ? '0 0 0 2px #fff, 0 14px 34px rgba(0,0,0,.55)' : '0 8px 24px rgba(0,0,0,.4)',
          transform: dragging ? 'scale(1.08)' : arming ? 'scale(0.94)' : 'scale(1)',
          cursor: dragging ? 'grabbing' : 'pointer',
          transition: 'transform .15s ease, box-shadow .15s ease',
        }}
      >
        {/* Fills left to right while the button is held, so the wait is visible. */}
        <span aria-hidden style={{
          position: 'absolute', left: 0, bottom: 0, height: 3, borderRadius: 3,
          background: on ? '#0a0710' : '#fff', opacity: arming ? 0.75 : 0,
          width: arming ? '100%' : '0%',
          transition: arming ? `width ${HOLD_MS}ms linear` : 'none',
        }} />
        <span style={{ fontSize: 16, lineHeight: 1 }}>🏳️‍🌈</span>
        {on ? 'Pride ON' : 'Pride mode'}
      </button>

      {burst && (
        <div aria-hidden style={{ position: 'fixed', inset: 0, zIndex: 8999, pointerEvents: 'none', overflow: 'hidden' }}>
          {Array.from({ length: 28 }).map((_, i) => {
            const colors = ['#e0507a', '#e6a15a', '#e6c07a', '#3fd0c4', '#6b8be0', '#b96bd8']
            const left = Math.random() * 100
            const delay = Math.random() * 0.25
            const dur = 0.8 + Math.random() * 0.5
            const size = 7 + Math.random() * 8
            return (
              <span key={i} style={{
                position: 'absolute', top: '-16px', left: `${left}%`, width: size, height: size,
                background: colors[i % colors.length], borderRadius: i % 2 ? '50%' : '2px',
                animation: `prideFall ${dur}s ${delay}s cubic-bezier(.4,.2,.4,1) forwards`,
              }} />
            )
          })}
          <style dangerouslySetInnerHTML={{ __html: `@keyframes prideFall{to{transform:translateY(110vh) rotate(540deg);opacity:0}}` }} />
        </div>
      )}
    </>
  )
}
