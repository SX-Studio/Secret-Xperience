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
  { key: 'store', brand: 'pay', name: 'Shop', domain: 'secretxperience.store', note: 'Counted separately since 29 Nov 2026; before that the shop home page was counted under SecretXperience.' },
  { key: 'c24', brand: 'c24', name: 'Content24', domain: 'content24market.space' },
]

const nf = new Intl.NumberFormat('en-GB')
const dayLabel = (iso: string) => new Date(iso + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })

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
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label="Visitors per day, last 30 days">
        {series.map((s, i) => {
          const h = s.visitors === 0 ? 1 : Math.max(2, (s.visitors / max) * (H - 2))
          return (
            <rect key={s.d} x={i * (bw + gap)} y={H - h} width={bw} height={h} rx={1}
              className={s.visitors === 0 ? 'zero' : undefined}>
              <title>{`${dayLabel(s.d)}: ${nf.format(s.visitors)} visitors · ${nf.format(s.views)} views`}</title>
            </rect>
          )
        })}
      </svg>
      <div className="ck-an-axis">
        <span>{series.length ? dayLabel(series[0].d) : ''}</span>
        <span>peak {nf.format(max)} / day</span>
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
          No figures yet. {stats?.reason === 'not_configured' || !stats
            ? 'This site is not connected to the control room yet.'
            : `The site did not answer (${stats.reason}).`}
        </p>
      ) : (
        <>
          <div className="ck-an-kpis">
            {([['Today', stats.today], ['7 days', stats.d7], ['30 days', stats.d30]] as const).map(([label, c]) => (
              <div key={label} className="ck-an-kpi">
                <div className="n">{nf.format(c.visitors)}</div>
                <div className="l">{label}</div>
                <div className="s">{nf.format(c.views)} views</div>
              </div>
            ))}
          </div>
          <DailyBars series={stats.series} />
          <TopList title="Most viewed pages" empty="No visits yet."
            rows={stats.pages.map(p => ({ label: p.path, value: p.views }))} />
          <div className="ck-an-two">
            <TopList title="Coming from" empty="No external source."
              rows={stats.referrers.map(r => ({ label: r.host, value: r.visitors }))} />
            <TopList title="Countries" empty="Unknown."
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
        <h2>Visitors</h2>
        <span className="tag">last 30 days · Belgian time</span>
      </div>
      {failed ? (
        <p className="ck-an-off">The visitor figures could not be loaded.</p>
      ) : !data ? (
        <div className="ck-grid">{SITES.map(s => <article key={s.key} className={`ck-card ${s.brand} ck-an-card`}><div className="ck-card-h"><h3>{s.name}</h3></div><p className="ck-card-blurb">loading…</p></article>)}</div>
      ) : (
        <>
          <div className="ck-grid">
            {SITES.map(s => <SiteCard key={s.key} site={s} stats={data.sites[s.key]} />)}
          </div>
          <p className="ck-an-foot">
            A visitor = one browser session (no cookies, not linked to an account). Someone who comes back on another day counts again.
          </p>
        </>
      )}
    </>
  )
}
