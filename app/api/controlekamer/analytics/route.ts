import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import { controlRoomAccess } from '../../../lib/controlRoomAccess'

export const dynamic = 'force-dynamic'

const C24_STATS_URL = 'https://content24market.space/api/stats/visitors'

function admin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  )
}

// Content24 is a separate app with its own database. It publishes the same aggregate
// shape from its own endpoint; we fetch it server-to-server so no browser on either site
// ever makes a request to the other.
async function content24Stats(db: ReturnType<typeof admin>): Promise<Record<string, unknown>> {
  const { data } = await db.from('app_settings').select('key, value').in('key', ['c24_stats_secret', 'c24_stats_url'])
  const settings = Object.fromEntries((data || []).map((r: any) => [r.key, r.value]))
  const secret = (settings.c24_stats_secret || '').trim()
  if (!secret) return { connected: false, reason: 'not_configured' }

  try {
    const res = await fetch(settings.c24_stats_url || C24_STATS_URL, {
      headers: { Authorization: `Bearer ${secret}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(6000),
    })
    if (!res.ok) return { connected: false, reason: `content24 answered ${res.status}` }
    const json = await res.json()
    return { connected: true, ...json }
  } catch (e: any) {
    return { connected: false, reason: e?.name === 'TimeoutError' ? 'content24 timed out' : 'content24 unreachable' }
  }
}

// Visitor analytics for the control room. Aggregates only — counts, paths, referrer
// hosts and countries; no account, IP or session id leaves this route.
export async function GET() {
  if (!(await controlRoomAccess())) return NextResponse.json({ error: 'locked' }, { status: 401 })

  const db = admin()
  const [own, c24] = await Promise.all([db.rpc('control_room_analytics'), content24Stats(db)])

  if (own.error) {
    console.error('[controlekamer] analytics rpc failed:', own.error.message)
    return NextResponse.json({ error: 'analytics_unavailable' }, { status: 500 })
  }

  const payload = own.data as { generated_at: string; timezone: string; sites: Record<string, unknown> }
  return NextResponse.json({ ...payload, sites: { ...payload.sites, c24 } })
}
