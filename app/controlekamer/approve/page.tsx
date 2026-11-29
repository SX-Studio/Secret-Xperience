'use client'

import { useEffect, useState } from 'react'
import { createClient } from '../../lib/supabase'
import { CK_CSS } from '../styles'

type Phase = 'checking' | 'anon' | 'forbidden' | 'ready' | 'done' | 'error'
type Info = { code: string; device?: string; ip?: string; status: string; created_at?: string; expires_at?: string }

export default function ApprovePage() {
  const [phase, setPhase] = useState<Phase>('checking')
  const [info, setInfo] = useState<Info | null>(null)
  const [working, setWorking] = useState(false)
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null)
  const [token, setToken] = useState('')

  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get('t') || ''
    setToken(t)
    ;(async () => {
      if (!t) { setPhase('error'); return }
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) { setPhase('anon'); return }
      const { data: profile } = await supabase.from('profiles').select('role').eq('id', session.user.id).maybeSingle()
      if (profile?.role !== 'admin') { setPhase('forbidden'); return }
      try {
        const r = await fetch(`/api/controlekamer/approve?t=${encodeURIComponent(t)}`)
        if (r.status === 401 || r.status === 403) { setPhase('forbidden'); return }
        if (!r.ok) { setPhase('error'); return }
        const j = await r.json()
        setInfo(j)
        if (j.status !== 'pending') { setResult({ ok: false, text: `This request is already ${j.status}.` }); setPhase('done'); return }
        setPhase('ready')
      } catch { setPhase('error') }
    })()
  }, [])

  const decide = async (action: 'approve' | 'deny') => {
    setWorking(true)
    try {
      const r = await fetch('/api/controlekamer/approve', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, action }),
      })
      const j = await r.json()
      if (!r.ok) { setResult({ ok: false, text: j.error === 'expired' ? 'The code has expired.' : 'Could not process the request.' }) }
      else if (action === 'approve') setResult({
        ok: true,
        text: j.otpRequired
          ? 'Approved. We sent an SMS code. Enter it on the desktop to finish.'
          : 'Desktop approved. You can continue on the computer.',
      })
      else setResult({ ok: false, text: 'Request denied.' })
      setPhase('done')
    } catch { setResult({ ok: false, text: 'Network error.' }); setPhase('done') }
    finally { setWorking(false) }
  }

  const nextUrl = typeof window !== 'undefined' ? `/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}` : '/login'

  return (
    <div className="ck ck-appr">
      <style dangerouslySetInnerHTML={{ __html: CK_CSS }} />
      <div className="ck-appr-card">
        <div className="ck-eyebrow">Control Room · Approval</div>
        <h1 className="ck-serif">Desktop access</h1>

        {phase === 'checking' && <p className="ck-lede">Checking…</p>}

        {phase === 'anon' && (
          <>
            <p className="ck-lede">Sign in as admin to approve this desktop.</p>
            <a className="ck-authlink" href={nextUrl}>Sign in →</a>
          </>
        )}

        {phase === 'forbidden' && <p className="ck-lede">This account has no admin rights for the control room.</p>}

        {phase === 'error' && <p className="ck-lede">Invalid or expired approval link.</p>}

        {phase === 'ready' && info && (
          <>
            <p className="ck-lede">A desktop is asking for access to the control room. Check that the code below matches <b>exactly</b> what is on that screen.</p>
            <div className="ck-appr-code">
              <div className="l">Compare this code</div>
              <div className="c">{info.code}</div>
            </div>
            <div className="ck-meta">
              {info.device && <div><span>Device</span><b>{info.device.slice(0, 60)}</b></div>}
              {info.ip && <div><span>IP</span><b>{info.ip}</b></div>}
              {info.created_at && <div><span>Requested</span><b>{new Date(info.created_at).toLocaleTimeString()}</b></div>}
            </div>
            <div className="ck-appr-actions">
              <button className="ck-deny" onClick={() => decide('deny')} disabled={working}>Deny</button>
              <button className="ck-approve" onClick={() => decide('approve')} disabled={working}>{working ? '…' : 'Approve'}</button>
            </div>
            <p className="ck-warn">Only approve if you are opening this desktop yourself right now. Access stays valid for 12 hours.</p>
          </>
        )}

        {phase === 'done' && result && (
          <div className={`ck-appr-result ${result.ok ? 'ok' : 'bad'}`}>
            <div className="big">{result.ok ? '✓' : '✕'}</div>
            <div>{result.text}</div>
          </div>
        )}
      </div>
    </div>
  )
}
