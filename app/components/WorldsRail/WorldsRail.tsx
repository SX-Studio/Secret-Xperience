'use client'

import './styles.css'

// The thirteen worlds as a compact rail: two rows that swipe sideways on a phone,
// a 7-column grid on wider screens. Uses the same branded photos as before
// (/categories/<slug>.jpg). The small label baked into the foot of each image is
// shaded out and the name is drawn large in the middle (owner 2027-01-02).

const WORLDS: { label: string; slug: string; route: string; }[] = [
  { label: 'Escorts',           slug: 'escorts',    route: '/escorts' },
  { label: 'Private Reception', slug: 'companions', route: '/private-reception' },
  { label: 'Pride',             slug: 'pride',      route: '/pride' },
  { label: 'Nightlife',         slug: 'nightlife',  route: '/nightlife' },
  { label: 'Creators',          slug: 'creators',   route: '/creators' },
  { label: 'Rentals',           slug: 'rentals',    route: '/rentals' },
  { label: 'Hotels',            slug: 'hotels',     route: '/hotels' },
  { label: 'Events',            slug: 'events',     route: '/events' },
  { label: 'Shop',              slug: 'shop',       route: '/shop' },
  { label: 'Live',              slug: 'live',       route: '/live' },
  { label: 'Jobs',              slug: 'jobs',       route: '/jobs' },
  { label: 'Videos',            slug: 'videos',     route: '/videos' },
  { label: 'News',              slug: 'news',       route: '/news' },
]

export default function WorldsRail() {
  return (
    <section className="wr-section wr-emerald" data-screen-label="Thirteen worlds">
      <div className="wr-inner">
        <header className="wr-head">
          <div>
            <span className="wr-eyebrow">THIRTEEN WORLDS · ONE MEMBERSHIP</span>
            <h2 className="wr-title">Choose your <em>world</em></h2>
          </div>
          <span className="wr-hint" aria-hidden="true">SWIPE →</span>
        </header>

        <nav className="wr-rail" aria-label="Thirteen worlds">
          {WORLDS.map((w, i) => (
            <a key={w.route} href={w.route} className={`wr-card lcs-${(i % 6) + 1}`} aria-label={w.label}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="wr-photo" src={`/categories/${w.slug}.jpg`} alt={w.label} loading="lazy" />
              <span className="wr-name" aria-hidden="true">{w.label}</span>
            </a>
          ))}
        </nav>
      </div>
    </section>
  )
}
