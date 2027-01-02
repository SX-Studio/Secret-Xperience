import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { FEATURED_VENUES, featuredVenue } from '../../data/featuredVenues'
import AutoPlayVideo from '../../components/AutoPlayVideo'

// Page of a featured venue (app/data/featuredVenues.ts): what it is, where it is,
// opening hours, theme days, its social channels and a link to its own website.

export function generateStaticParams() {
  return FEATURED_VENUES.map(v => ({ slug: v.slug }))
}
export const dynamicParams = false

const BASE = 'https://www.secretxperience.eu'

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const v = featuredVenue(params.slug)
  if (!v) return {}
  const title = `${v.name} — ${v.city} | SecretXperience`
  const description = `${v.name} in ${v.city}, ${v.country}: address, opening hours, weekly theme days, social channels and a link to the official website.`
  return { title, description, alternates: { canonical: `${BASE}/venues/${v.slug}` }, openGraph: { title, description } }
}

const DAY_CODE: Record<string, string> = { Monday: 'Mo', Tuesday: 'Tu', Wednesday: 'We', Thursday: 'Th', Friday: 'Fr', Saturday: 'Sa', Sunday: 'Su' }

const CSS = `
.fv{background:#080612;color:#ece8e1;min-height:100vh;font-family:Poppins,sans-serif}
.fv a{color:inherit}
.fv-nav{display:flex;align-items:center;justify-content:space-between;padding:0 1.5rem;height:64px;position:sticky;top:0;z-index:200;background:rgba(8,6,18,.92);backdrop-filter:blur(18px);border-bottom:.5px solid rgba(255,255,255,.06)}
.fv-logo{font:400 26px/1 'Cormorant Garamond',serif;color:#c5a05a;text-decoration:none}
.fv-back{height:36px;padding:0 14px;border:.5px solid rgba(255,255,255,.14);border-radius:10px;color:rgba(236,232,225,.7);font-size:13px;text-decoration:none;display:flex;align-items:center;gap:6px}
.fv-hero{position:relative;overflow:hidden;padding:4.5rem 1.5rem 3.5rem;text-align:center;border-bottom:1px solid rgba(214,168,78,.25);
 background:radial-gradient(ellipse at 50% -10%,rgba(214,168,78,.28),transparent 62%),radial-gradient(ellipse at 85% 110%,rgba(120,40,90,.4),transparent 60%),#0b0906}
.fv-eyebrow{font:700 11px/1 Poppins,sans-serif;letter-spacing:.3em;text-transform:uppercase;color:#e0b25a;margin-bottom:1.1rem}
.fv-h1{font:400 clamp(2.4rem,6vw,4.2rem)/1.05 'Cormorant Garamond',serif;margin:0;color:#fff}
.fv-h1 em{color:#e0b25a}
.fv-tag{font:italic 400 clamp(17px,2.4vw,22px)/1.4 'Cormorant Garamond',serif;color:rgba(244,236,220,.8);margin:.9rem 0 1.6rem}
.fv-cta-row{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}
.fv-btn{display:inline-flex;align-items:center;gap:8px;padding:12px 22px;border-radius:999px;font:700 13.5px/1 Poppins,sans-serif;text-decoration:none;letter-spacing:.02em}
.fv-btn.gold{background:linear-gradient(90deg,#c99a3f,#e8c97a);color:#1a1206 !important}
.fv-btn.line{border:1px solid rgba(214,168,78,.5);color:#e8c97a !important}
.fv-btn:focus-visible,.fv-card a:focus-visible,.fv-back:focus-visible{outline:2px solid #e8c97a;outline-offset:3px}
.fv-wrap{max-width:1080px;margin:0 auto;padding:2.5rem 1.5rem 4.5rem;display:grid;gap:1.5rem}
.fv-two{display:grid;grid-template-columns:1.15fr .85fr;gap:1.5rem}
.fv-card{background:rgba(20,14,26,.6);border:.5px solid rgba(214,168,78,.26);border-radius:16px;padding:1.5rem 1.6rem}
.fv-h2{font:400 26px/1.15 'Cormorant Garamond',serif;color:#fff;margin:0 0 1rem;display:flex;align-items:center;gap:10px}
.fv-h2 i{color:#e0b25a;font-size:20px}
.fv-p{font-size:14.5px;line-height:1.75;color:rgba(236,232,225,.75);margin:0 0 .8rem}
.fv-hl{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;margin-top:1.1rem}
.fv-hl div{border:.5px solid rgba(255,255,255,.08);border-radius:12px;padding:14px 15px;background:rgba(255,255,255,.02)}
.fv-hl i{color:#e0b25a;font-size:20px}
.fv-hl b{display:block;font:600 14px/1.3 Poppins,sans-serif;color:#fff;margin:6px 0 3px}
.fv-hl span{font-size:12.5px;line-height:1.55;color:rgba(236,232,225,.62)}
.fv-hours{width:100%;border-collapse:collapse;font-size:14px}
.fv-hours td{padding:9px 0;border-bottom:.5px solid rgba(255,255,255,.07);color:rgba(236,232,225,.8)}
.fv-hours td:last-child{text-align:right;font-variant-numeric:tabular-nums;color:#fff}
.fv-hours tr:last-child td{border-bottom:0}
.fv-contact{list-style:none;margin:0;padding:0;display:grid;gap:12px;font-size:14.5px}
.fv-contact li{display:flex;gap:12px;align-items:flex-start;color:rgba(236,232,225,.82);line-height:1.5}
.fv-contact i{color:#e0b25a;font-size:19px;margin-top:2px}
.fv-contact a{text-decoration:underline;text-decoration-color:rgba(214,168,78,.5);text-underline-offset:3px}
.fv-days{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px}
.fv-day{border-radius:14px;padding:16px;border:.5px solid rgba(214,168,78,.3);background:linear-gradient(150deg,rgba(214,168,78,.13),rgba(120,40,90,.14))}
.fv-day small{font:600 10px/1 Poppins,sans-serif;letter-spacing:.22em;text-transform:uppercase;color:#e0b25a}
.fv-day b{display:block;font:500 21px/1.15 'Cormorant Garamond',serif;color:#fff;margin:8px 0 6px}
.fv-day span{font-size:12.5px;line-height:1.55;color:rgba(236,232,225,.68)}
.fv-links{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px}
.fv-link{display:flex;gap:13px;align-items:center;padding:15px 16px;border-radius:14px;border:.5px solid rgba(255,255,255,.1);background:rgba(255,255,255,.025);text-decoration:none;transition:border-color .2s}
.fv-link:hover{border-color:rgba(232,201,122,.7)}
.fv-reel{border:1px solid rgba(214,168,78,.6);background:linear-gradient(150deg,rgba(214,168,78,.18),rgba(120,40,90,.16))}
.fv-link i{font-size:26px;color:#e0b25a;flex:none}
.fv-link b{display:block;font:600 14px/1.3 Poppins,sans-serif;color:#fff}
.fv-link span{font-size:12.5px;line-height:1.5;color:rgba(236,232,225,.62)}
.fv-gallery{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px}
.fv-video{width:100%;aspect-ratio:16/9;display:block;border-radius:12px;background:#000;object-fit:cover}
.fv-gallery img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:12px;display:block}
.fv-final{text-align:center;padding:2.2rem 1.5rem;border-radius:18px;border:1px solid rgba(214,168,78,.45);background:radial-gradient(ellipse at 50% 0,rgba(214,168,78,.2),transparent 70%),#0b0906}
.fv-final h2{font:400 clamp(24px,3.4vw,32px)/1.15 'Cormorant Garamond',serif;color:#fff;margin:0 0 .5rem}
.fv-final p{font-size:14px;color:rgba(236,232,225,.7);margin:0 0 1.3rem}
.fv-note{font-size:11.5px;line-height:1.6;color:rgba(236,232,225,.4);text-align:center}
@media(max-width:820px){.fv-two{grid-template-columns:1fr}}
@media(max-width:520px){.fv-hero{padding:3.2rem 1.2rem 2.6rem}.fv-wrap{padding:1.6rem 1rem 3.5rem}.fv-card{padding:1.25rem 1.15rem}.fv-btn{width:100%;justify-content:center}}
`

export default function FeaturedVenuePage({ params }: { params: { slug: string } }) {
  const v = featuredVenue(params.slug)
  if (!v) notFound()

  const [first, ...tail] = v.name.split(' ')
  const rest = tail.length ? tail.join(' ') : first
  const mapsQuery = encodeURIComponent(`${v.name}, ${v.street}, ${v.postcode} ${v.city}`)
  const ext = { target: '_blank', rel: 'noopener noreferrer nofollow sponsored' } as const
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: v.name,
    url: v.website,
    telephone: v.phoneHref.replace('tel:', ''),
    email: v.email,
    address: { '@type': 'PostalAddress', streetAddress: v.street, postalCode: v.postcode, addressLocality: v.city, addressCountry: 'NL' },
    openingHoursSpecification: v.hours.map(h => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: `https://schema.org/${h.day}`, opens: h.open, closes: h.close })),
    openingHours: v.hours.map(h => `${DAY_CODE[h.day]} ${h.open}-${h.close}`),
    sameAs: v.socials.map(s => s.href),
  }

  return (
    <div className="fv">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <nav className="fv-nav">
        <Link href="/" className="fv-logo">Secret<em style={{ fontWeight: 300 }}>Xperience</em></Link>
        <Link href="/nightlife" className="fv-back"><i className="ti ti-arrow-left" aria-hidden="true" /> Clubs &amp; saunas</Link>
      </nav>

      <header className="fv-hero">
        <div className="fv-eyebrow">✦ Featured venue · {v.kind}</div>
        <h1 className="fv-h1" translate="no">{tail.length > 0 && <>{first} </>}<em>{rest}</em></h1>
        <p className="fv-tag">{v.tagline}</p>
        <div className="fv-cta-row">
          <a className="fv-btn gold" href={v.website} {...ext}>Visit the official website <i className="ti ti-arrow-up-right" aria-hidden="true" /></a>
          <a className="fv-btn line" href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`} {...ext}><i className="ti ti-map-pin" aria-hidden="true" /> Route</a>
          <a className="fv-btn line" href={v.phoneHref}><i className="ti ti-phone" aria-hidden="true" /> Call</a>
        </div>
      </header>

      <main className="fv-wrap">
        {v.promoVideo && (
          <section className="fv-card" aria-labelledby="fv-video">
            <h2 className="fv-h2" id="fv-video"><i className="ti ti-movie" aria-hidden="true" /> Promo video</h2>
            <AutoPlayVideo className="fv-video" src={v.promoVideo.src} poster={v.promoVideo.poster} label={`${v.name} promo video`} />
            <p className="fv-note" style={{ marginTop: 10 }}>The club&rsquo;s own promo video, from {v.website.replace('https://', '')}.</p>
          </section>
        )}

        <section className="fv-card" aria-labelledby="fv-about">
          <h2 className="fv-h2" id="fv-about"><i className="ti ti-building-pavilion" aria-hidden="true" /> About the club</h2>
          {v.intro.map(p => <p className="fv-p" key={p}>{p}</p>)}
          <div className="fv-hl">
            {v.highlights.map(h => (
              <div key={h.title}><i className={`ti ${h.icon}`} aria-hidden="true" /><b>{h.title}</b><span>{h.text}</span></div>
            ))}
          </div>
        </section>

        {v.photos.length > 0 && (
          <section className="fv-card" aria-labelledby="fv-photos">
            <h2 className="fv-h2" id="fv-photos"><i className="ti ti-photo" aria-hidden="true" /> Photos</h2>
            <div className="fv-gallery">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {v.photos.map(p => <img key={p.src} src={p.src} alt={p.alt} loading="lazy" />)}
            </div>
          </section>
        )}

        <div className="fv-two">
          <section className="fv-card" aria-labelledby="fv-contact">
            <h2 className="fv-h2" id="fv-contact"><i className="ti ti-map-pin" aria-hidden="true" /> Address &amp; contact</h2>
            <ul className="fv-contact">
              <li><i className="ti ti-map-pin" aria-hidden="true" /><span><span translate="no">{v.street}<br />{v.postcode} {v.city}</span><br />{v.country}<br /><a href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`} {...ext}>Open in Google Maps</a></span></li>
              <li><i className="ti ti-phone" aria-hidden="true" /><a href={v.phoneHref}>{v.phone}</a></li>
              <li><i className="ti ti-mail" aria-hidden="true" /><a href={`mailto:${v.email}`}>{v.email}</a></li>
              <li><i className="ti ti-world" aria-hidden="true" /><a href={v.website} {...ext}>{v.website.replace('https://', '')}</a></li>
            </ul>
          </section>

          <section className="fv-card" aria-labelledby="fv-hours">
            <h2 className="fv-h2" id="fv-hours"><i className="ti ti-clock" aria-hidden="true" /> Opening hours</h2>
            <table className="fv-hours">
              <tbody>
                {v.hours.map(h => <tr key={h.day}><td>{h.day}</td><td>{h.open} – {h.close}</td></tr>)}
              </tbody>
            </table>
          </section>
        </div>

        {v.themeDays.length > 0 && (
        <section className="fv-card" aria-labelledby="fv-days">
          <h2 className="fv-h2" id="fv-days"><i className="ti ti-calendar-star" aria-hidden="true" /> Weekly theme days</h2>
          <div className="fv-days">
            {v.themeDays.map(t => <div className="fv-day" key={t.day}><small>{t.day}</small><b>{t.title}</b>{t.text && <span>{t.text}</span>}</div>)}
          </div>
        </section>
        )}

        <section className="fv-card" aria-labelledby="fv-social">
          <h2 className="fv-h2" id="fv-social"><i className="ti ti-player-play" aria-hidden="true" /> Videos &amp; social</h2>
          <p className="fv-p">The club posts its videos, reels and behind-the-scenes clips on its own channels.</p>
          <div className="fv-links">
            {v.reel && (
              <a className="fv-link fv-reel" href={v.reel} {...ext}><i className="ti ti-player-play-filled" aria-hidden="true" /><span><b>Watch the reel</b><span>Opens on Instagram · 18+ account, sign-in needed</span></span></a>
            )}
            {v.videos.map(x => (
              <a className="fv-link" key={x.href} href={x.href} {...ext}><i className="ti ti-player-play" aria-hidden="true" /><span><b>{x.title}</b><span>Watch on {x.platform}</span></span></a>
            ))}
            {v.socials.map(s => (
              <a className="fv-link" key={s.href} href={s.href} {...ext}><i className={`ti ${s.icon}`} aria-hidden="true" /><span><b>{s.label}</b><span translate="no">{s.handle}</span></span></a>
            ))}
            {v.media.map(m => (
              <a className="fv-link" key={m.label} href={m.href} {...ext}><i className={`ti ${m.icon}`} aria-hidden="true" /><span><b>{m.label}</b><span>{m.text}</span></span></a>
            ))}
          </div>
        </section>

        <section className="fv-final">
          <h2>Plan your visit</h2>
          <p>Prices, house rules and the latest events are on the club&rsquo;s own website.</p>
          <a className="fv-btn gold" href={v.website} {...ext}>Go to {v.website.replace('https://', '')} <i className="ti ti-arrow-up-right" aria-hidden="true" /></a>
        </section>

        <p className="fv-note">Details as published by the venue on its own website and social channels. Check the official website for current hours, prices and house rules. 18+ only.</p>
      </main>
    </div>
  )
}
