// The one marketplace footer. It mirrors the homepage footer's link set so every
// page offers the same way onward. Mounted from per-section layout.tsx files —
// never from the root layout, because the root also serves the storefront host,
// where a link into the marketplace must not appear.

const COLS: { title: string; links: [string, string][] }[] = [
  { title: 'About', links: [['/about', 'Our story'], ['/how-it-works', 'How it works'], ['/trust-safety', 'Trust & safety'], ['/faq', 'FAQ'], ['/press', 'Press']] },
  { title: 'Browse', links: [
    ['/escorts', 'Escorts'], ['/private-reception', 'Private Reception'], ['/nightlife', 'Nightlife'], ['/venues', 'Venues'],
    ['/swingers', 'Swinger & Parenclubs'], ['/fetish', 'Fetish & Domina'], ['/pride', 'Pride · LGBTQ+'], ['/events', 'Events'], ['/news', 'News'],
    ['/jobs', 'Jobs & Vacancies'], ['/creators', 'Creators'], ['/rentals', 'Rentals'], ['/livestreams', 'Live Shows'], ['/live', 'Live Cams'],
  ] },
  { title: 'Resources', links: [['/regulations', 'Regulation & Rights'], ['/medical', 'Medical Information'], ['/partners', 'Partners & Links'], ['/advertise', 'List a service'], ['/contact', 'Contact support'], ['/report', 'Report a listing']] },
  { title: 'Legal', links: [['/terms', 'Terms of Use'], ['/privacy', 'Privacy Policy'], ['/cookies', 'Cookie Policy'], ['/dmca', 'DMCA'], ['/2257', '18 U.S.C. § 2257']] },
]

const CSS = `
.sxf{background:var(--bg1,#0a0a0a);border-top:0.5px solid var(--b,rgba(255,255,255,0.08));padding:3.5rem 1.5rem 2rem;color:var(--t2,rgba(236,232,225,0.55));font-family:var(--sans,'Poppins',sans-serif);position:relative;z-index:1}
.sxf-in{max-width:1200px;margin:0 auto}
.sxf-brand{font-family:var(--serif,'Cormorant Garamond',serif);font-size:22px;color:var(--t,#ece8e1);text-decoration:none;letter-spacing:.02em}
.sxf-brand em{font-style:normal;color:var(--gold,#c5a05a)}
.sxf-tag{font-size:13px;line-height:1.7;margin:.5rem 0 2.25rem;max-width:420px}
.sxf-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:2rem;margin-bottom:2.5rem}
.sxf-h{font-size:11px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:var(--gold,#c5a05a);margin-bottom:.9rem}
.sxf-col a{display:block;font-size:13px;line-height:1.3;padding:.3rem 0;color:var(--t2,rgba(236,232,225,0.55));text-decoration:none;transition:color .15s}
.sxf-col a:hover{color:var(--t,#ece8e1)}
.sxf-bot{border-top:0.5px solid var(--b,rgba(255,255,255,0.08));padding-top:1.5rem;font-size:12px;line-height:1.7;color:var(--t3,rgba(236,232,225,0.35))}
@media(max-width:760px){.sxf{padding:2.5rem 1.25rem 6rem}.sxf-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:1.75rem 1.25rem}}
`

export default function SiteFooter() {
  return (
    <footer className="sxf">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="sxf-in">
        <a href="/" className="sxf-brand">Secret<em>Xperience</em></a>
        <p className="sxf-tag">Discreet, verified, premium adult experiences across Europe.</p>
        <div className="sxf-grid">
          {COLS.map(col => (
            <nav key={col.title} className="sxf-col" aria-label={col.title}>
              <div className="sxf-h">{col.title}</div>
              {col.links.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
            </nav>
          ))}
        </div>
        <div className="sxf-bot">
          © {new Date().getFullYear()} SecretXperience.eu — All rights reserved. Adults only (18+). All listed advertisers are independent contractors.
        </div>
      </div>
    </footer>
  )
}
