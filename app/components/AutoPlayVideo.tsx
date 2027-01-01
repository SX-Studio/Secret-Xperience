'use client'

import { useEffect, useRef } from 'react'

// A muted, looping video that starts by itself once it scrolls into view and
// pauses when it leaves. Nothing is downloaded before that. Visitors who ask
// their device for reduced motion get the still and a play button instead.
export default function AutoPlayVideo({ src, poster, label, className }: { src: string; poster?: string; label: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const v = ref.current
    if (!v || typeof IntersectionObserver === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let userPaused = false
    const onPause = () => { if (!v.ended && v.dataset.auto !== '1') userPaused = true }
    const onPlay = () => { userPaused = false }
    v.addEventListener('pause', onPause)
    v.addEventListener('play', onPlay)
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        if (!userPaused) { v.muted = true; v.play().catch(() => {}) }
      } else if (!v.paused) {
        v.dataset.auto = '1'; v.pause(); setTimeout(() => { delete v.dataset.auto }, 0)
      }
    }, { threshold: 0.5 })
    io.observe(v)
    return () => { io.disconnect(); v.removeEventListener('pause', onPause); v.removeEventListener('play', onPlay) }
  }, [])

  return (
    <video ref={ref} className={className} controls muted loop playsInline preload="none" poster={poster} aria-label={label}>
      <source src={src} type="video/mp4" />
    </video>
  )
}
