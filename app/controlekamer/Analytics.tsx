'use client'

import { useEffect, useState } from 'react'

type Count = { visitors: number; views: number }
type SiteStats = {
  connected?: boolean
  reason?: string
  today: Count; d7: Count; d30: Count
  series: { d: string; visitors: number; views: number }[]
  pages: { path: string; views: number; visitors: number }[]
  referrers: { host: string; visitors: number }[]
  countries: { country: string; visitors: number }[]
}
type Payload = { generated_at: string; sites: Record<string, SiteStats> }

const SITES: { key: string; brand: string; name: string; domain: string; note?: string }[] = [
  { key: 'sx', brand: 'sx', name: 'SecretXperience', domain: 'secretxperience.eu · .nl' },
  { key: 'store', brand: 'pay', name: 'Shop', domain: 'secretxperience.store', note: 'Apart geteld sinds 29 nov 2026; de startpagina van de shop zat daarvoor bij SecretXperience.' },
  { key: 'c24', brand: 'c24', name: 'Content24', domain: 'content24market.space' },
]

const nf = new Intl.NumberFormat('nl-BE')
const dayLabel = (iso: string) => new Date(iso + 'T12:00:00').toLocaleDateString('nl-BE', { day: 'numeric', month: 'short' })

function flag(code: string): string {
  if (!/^[A-Za-z]{2}$/.test(code)) return ''
  return String.fromCodePoint(...code.toUpperCase().split('').map(c => 0x1f1e6 + c.charCodeAt(0) - 65))
}

// Daily visitors, one bar per day. Each bar carries its own date and value as a tooltip.
function DailyBars({ series }: { series: SiteStats['series'] }) {
  const max = Math.max(1, ...series.map(s => s.visitors))
  const W = 300, H = 64, gap = 2
  const bw = (W - gap * (series.length - 1)) / series.length
  return (
    <div className="ck-an-chart">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label="Bezoekers per dag, laatste 30 dagen">
        {series.map((s, i) => {
          const h = s.visitors === 0 ? 1 : Math.max(2, (s.visitors / max) * (H - 2))
          return (
            <rect key={s.d} x={i * (bw + gap)} y={H - h} width={bw} height={h} rx={1}
              className={s.visitors === 0 ? 'zero' : undefined}>
              <title>{`${dayLabel(s.d)}: ${nf.format(s.visitors)} bezoekers · ${nf.format(s.views)} weergaven`}</title>
            </rect>
          )
        })}
      </svg>
      <div className="ck-an-axis">
        <span>{series.length ? dayLabel(series[0].d) : ''}</span>
        <span>piek {nf.format(max)} / dag</span>
        <span>{series.length ? dayLabel(series[series.length - 1].d) : ''}</span>
      </div>
    </div>
  )
}

function TopList({ title, rows, empty }: { title: string; rows: { label: string; value: number }[]; empty: string }) {
  return (
    <div className="ck-an-list">
      <h4>{title}</h4>
      {rows.length === 0 ? <p className="ck-an-empty">{empty}</p> : (
        <ul>
          {rows.map(r => (
            <li key={r.label}><span className="k" title={r.label}>{r.label}</span><span className="v">{nf.format(r.value)}</span></li>
          ))}
        </ul>
      )}
    </div>
  )
}

function SiteCard({ site, stats }: { site: typeof SITES[number]; stats: SiteStats | undefined }) {
  const offline = !stats || stats.connected === false
  return (
    <article className={`ck-card ${site.brand} ck-an-card`}>
      <div className="ck-card-h"><h3>{site.name}</h3></div>
      <p className="ck-card-blurb">{site.domain}</p>

      {offline ? (
        <p className="ck-an-off">
          Nog geen cijfers. {stats?.reason === 'not_configured' || !stats
            ? 'Deze site is nog niet gekoppeld aan de controlekamer.'
            : `De site antwoordde niet (${stats.reason}).`}
        </p>
      ) : (
        <>
          <div className="ck-an-kpis">
            {([['Vandaag', stats.today], ['7 dagen', stats.d7], ['30 dagen', stats.d30]] as const).map(([label, c]) => (
              <div key={label} className="ck-an-kpi">
                <div className="n">{nf.format(c.visitors)}</div>
                <div className="l">{label}</div>
                <div className="s">{nf.format(c.views)} weergaven</div>
              </div>
            ))}
          </div>
          <DailyBars series={stats.series} />
          <TopList title="Meest bekeken pagina’s" empty="Nog geen bezoeken."
            rows={stats.pages.map(p => ({ label: p.path, value: p.views }))} />
          <div className="ck-an-two">
            <TopList title="Komt van" empty="Geen externe bron."
              rows={stats.referrers.map(r => ({ label: r.host, value: r.visitors }))} />
            <TopList title="Landen" empty="Onbekend."
              rows={stats.countries.map(c => ({ label: `${flag(c.country)} ${c.country}`.trim(), value: c.visitors }))} />
          </div>
          {site.note && <p className="ck-an-note">{site.note}</p>}
        </>
      )}
    </article>
  )
}

export default function Analytics() {
  const [data, setData] = useState<Payload | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    fetch('/api/controlekamer/analytics')
      .then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json() })
      .then(setData)
      .catch(() => setFailed(true))
  }, [])

  return (
    <>
      <div className="ck-section-h">
        <h2>Bezoekers</h2>
        <span className="tag">laatste 30 dagen · Belgische tijd</span>
      </div>
      {failed ? (
        <p className="ck-an-off">De bezoekcijfers konden niet geladen worden.</p>
      ) : !data ? (
        <div className="ck-grid">{SITES.map(s => <article key={s.key} className={`ck-card ${s.brand} ck-an-card`}><div className="ck-card-h"><h3>{s.name}</h3></div><p className="ck-card-blurb">laden…</p></article>)}</div>
      ) : (
        <>
          <div className="ck-grid">
            {SITES.map(s => <SiteCard key={s.key} site={s} stats={data.sites[s.key]} />)}
          </div>
          <p className="ck-an-foot">
            Een bezoeker = één browsersessie (zonder cookies, niet aan een account gekoppeld). Wie op twee dagen terugkomt telt twee keer.
          </p>
        </>
      )}
    </>
  )
}
