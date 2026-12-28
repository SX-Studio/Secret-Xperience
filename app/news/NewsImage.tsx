'use client'
import { useEffect, useRef, useState } from 'react'

/* Every article shows something from its source: the photo the source published
 * with the story, else the source's logo, else a card with the source's name.
 * Images are the source's own files, so a broken or blocked one falls back too. */
export default function NewsImage({ src, kind, source, hero = false }: { src: string | null; kind: string | null; source: string | null; hero?: boolean }) {
  const [failed, setFailed] = useState(false)
  const ref = useRef<HTMLImageElement>(null)
  // An image that failed before hydration never fires onError in React. "complete with
  // no pixels" can also mean "not started yet", so a probe decides instead of guessing.
  useEffect(() => {
    const i = ref.current
    if (!i || !src || !(i.complete && i.naturalWidth === 0)) return
    const probe = new Image()
    probe.referrerPolicy = 'no-referrer'
    probe.onerror = () => setFailed(true)
    probe.src = src
    return () => { probe.onerror = null }
  }, [src])

  const cls = `nws-img${hero ? ' nws-img-hero' : ''}`
  if (!src || failed) {
    return <div className={`${cls} nws-img-ph`} aria-hidden="true"><span>{source || 'SecretXperience News'}</span></div>
  }
  return (
    <div className={`${cls}${kind === 'logo' ? ' nws-img-logo' : ''}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={ref} src={src} alt="" loading={hero ? 'eager' : 'lazy'} referrerPolicy="no-referrer" onError={() => setFailed(true)} />
    </div>
  )
}
