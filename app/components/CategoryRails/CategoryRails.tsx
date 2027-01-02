'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { createClient } from '../../lib/supabase'
import { focusPosition, focusZoom } from '../../lib/imageFocus'
import { canonicalCity } from '../../lib/cities'
import { matchesProfileType } from '../../lib/listingFilters'
import './styles.css'

// Homepage listing rails per category (owner 2026-12-01): Premium escorts and
// premium Private Reception as two swipeable rows (5 visible on desktop, 3 on a
// phone), then one swipeable row each for the smaller categories.

type L = {
  id: string; title: string; category: string; subcategory: string | null; city: string | null
  age: number | null; price_from: number | null; images: string[] | null; image_focus: any
  tags: string[] | null; tier: string | null; verified: boolean | null; created_at: string
}

type Rail = { key: string; title: string; href: string; rows: 1 | 2 | 5; items: L[]; star?: boolean }

const PER_TWO_ROW = 20
const PER_ONE_ROW = 10
const PER_MIX = 35

const isPrivate = (l: L) => (l.subcategory || '').toLowerCase().startsWith('private reception')
const isPremium = (l: L) => l.tier === 'premium'
const hasPhoto = (l: L) => !!(l.images && l.images.length)

export default function CategoryRails({ portalTo = 'categoryRailsMount' }: { portalTo?: string }) {
  const [mount, setMount] = useState<Element | null>(null)
  const [rows, setRows] = useState<L[] | null>(null)

  useEffect(() => { setMount(document.getElementById(portalTo)) }, [portalTo])

  useEffect(() => {
    const supabase = createClient()
    ;(supabase as any).from('listings')
      .select('id,title,category,subcategory,city,age,price_from,images,image_focus,tags,tier,verified,created_at')
      .eq('active', true)
      .order('created_at', { ascending: false })
      .limit(1000)
      .then(({ data }: any) => setRows((data || []).filter(hasPhoto)))
  }, [])

  const rails = useMemo<Rail[]>(() => {
    if (!rows) return []
    const used = new Set<string>()
    const take = (list: L[], n: number) => {
      const out = list.filter(l => !used.has(l.id)).slice(0, n)
      out.forEach(l => used.add(l.id))
      return out
    }
    const escorts = rows.filter(l => l.category === 'escorts')
    const premium = take(escorts.filter(isPremium), PER_TWO_ROW)
    const priv = take(rows.filter(l => isPrivate(l) && isPremium(l)), PER_TWO_ROW)
    // Smaller rails may repeat an ad from the two big rails: they are separate entry points.
    const pick = (list: L[]) => list.slice(0, PER_ONE_ROW)
    const all: Rail[] = [
      { key: 'premium', title: 'Premium escorts', href: '/escorts', rows: 2, items: premium, star: true },
      { key: 'private', title: 'Premium Private Reception', href: '/private-reception', rows: 2, items: priv, star: true },
      { key: 'massage', title: 'Massage', href: '/massage', rows: 1, items: pick(rows.filter(l => l.category === 'massage')) },
      { key: 'domination', title: 'Domination', href: '/domination', rows: 1, items: pick(rows.filter(l => l.category === 'domination')) },
      { key: 'couples', title: 'Couples', href: '/escorts?gender=couple', rows: 1, items: pick(escorts.filter(l => matchesProfileType(l as any, 'couples'))) },
      { key: 'trans', title: 'Trans', href: '/escorts?gender=trans', rows: 1, items: pick(escorts.filter(l => matchesProfileType(l as any, 'trans-woman') || matchesProfileType(l as any, 'trans-man'))) },
      { key: 'men', title: 'Men', href: '/escorts?gender=male', rows: 1, items: pick(escorts.filter(l => matchesProfileType(l as any, 'men'))) },
      { key: 'companionship', title: 'Companionship', href: '/companionship', rows: 1, items: pick(rows.filter(l => l.category === 'companionship')) },
      // Owner 2026-12-01 (sheet): a 5-row mix of escorts and Private Reception not shown above.
      { key: 'mix', title: 'Escorts & Private Reception', href: '/escorts', rows: 5, items: take(rows.filter(l => l.category === 'escorts' || isPrivate(l)), PER_MIX) },
    ]
    return all.filter(r => r.items.length > 0)
  }, [rows])

  if (!mount || !rows || rails.length === 0) return null
  return createPortal(
    <div className="crl-wrap">
      {rails.map(r => <RailRow key={r.key} rail={r} />)}
    </div>,
    mount,
  )
}

function RailRow({ rail }: { rail: Rail }) {
  const ref = useRef<HTMLDivElement>(null)
  const scroll = (dir: number) => {
    const el = ref.current
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.9, behavior: 'smooth' })
  }
  return (
    <section className="crl-sec" aria-label={rail.title}>
      <header className="crl-head">
        <h2 className="crl-title">
          {rail.star && <span className="crl-star" aria-hidden="true">★</span>}
          {rail.title}
        </h2>
        <div className="crl-actions">
          <button type="button" className="crl-arrow" onClick={() => scroll(-1)} aria-label={`Scroll ${rail.title} left`}><i className="ti ti-chevron-left" aria-hidden="true" /></button>
          <button type="button" className="crl-arrow" onClick={() => scroll(1)} aria-label={`Scroll ${rail.title} right`}><i className="ti ti-chevron-right" aria-hidden="true" /></button>
          <a className="crl-all" href={rail.href}>View all <i className="ti ti-arrow-right" aria-hidden="true" /></a>
        </div>
      </header>
      <div ref={ref} className={`crl-rail crl-rows-${rail.rows}`}>
        {rail.items.map((l, i) => <Card key={l.id} l={l} star={rail.star} look={(i % 6) + 1} />)}
      </div>
    </section>
  )
}

function Card({ l, star, look }: { l: L; star?: boolean; look: number }) {
  const img = l.images![0]
  const adult = ['escorts', 'companionship', 'massage', 'domination'].includes(l.category)
  return (
    <a className={`crl-card lcs-${look}`} href={`/listings/${l.id}`}>
      <span className="crl-photo">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={img} alt={l.title} loading="lazy" decoding="async"
          style={{ objectPosition: focusPosition(l.image_focus, img), ...focusZoom(l.image_focus, img) }} />
        <span className="crl-badges">
          {star && <span className="crl-b crl-b-star" title="Premium">★</span>}
          {l.verified && <span className="crl-b crl-b-ok" title="Verified">✓</span>}
        </span>
      </span>
      <span className="crl-body">
        <span className="crl-name">{l.title}</span>
        <span className="crl-meta">
          {adult ? (l.age ? <span>{l.age}</span> : null) : (l.price_from ? <span>€{l.price_from}</span> : null)}
          <span className="crl-city"><i className="ti ti-map-pin" aria-hidden="true" /> {canonicalCity(l.city) || '—'}</span>
        </span>
      </span>
    </a>
  )
}
