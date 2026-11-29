'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { CK_CSS } from './styles'

type Status = 'loading' | 'pending' | 'awaiting_otp' | 'approved' | 'denied' | 'expired' | 'error'

export default function Gate() {
  const [status, setStatus] = useState<Status>('loading')
  const [code, setCode] = useState('')
  const [qrSvg, setQrSvg] = useState('')
  const [approveUrl, setApproveUrl] = useState('')
  const [copied, setCopied] = useState(false)
  const [phoneHint, setPhoneHint] = useState('')
  const [otp, setOtp] = useState('')
  const [otpErr, setOtpErr] = useState('')
  const [otpBusy, setOtpBusy] = useState(false)
  const [errText, setErrText] = useState('')
  const tokenRef = useRef<string>('')
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const stopPoll = () => { if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null } }

  const start = useCallback(async () => {
    stopPoll()
    setStatus('loading')
    try {
      const r = await fetch('/api/controlekamer/session', { method: 'POST' })
      const j = await r.json().catch(() => ({}))
      if (!r.ok) {
        setErrText(j.error === 'not_configured'
          ? 'The control room is not configured on the server yet (INTERNAL_SECRET is missing in Vercel).'
          : 'The server could not start a session.')
        setStatus('error'); return
      }
      tokenRef.current = j.token
      setCode(j.code); setQrSvg(j.qrSvg || ''); setApproveUrl(j.approveUrl || '')
      setStatus('pending')
      pollRef.current = setInterval(async () => {
        try {
          const pr = await fetch(`/api/controlekamer/session?token=${encodeURIComponent(tokenRef.current)}`)
          const pj = await pr.json()
          if (pj.status === 'approved') {
            stopPoll(); setStatus('approved')
            setTimeout(() => window.location.reload(), 500)
          } else if (pj.status === 'awaiting_otp') {
            stopPoll(); setPhoneHint(pj.phoneHint || ''); setStatus('awaiting_otp')
          } else if (pj.status === 'denied') { stopPoll(); setStatus('denied') }
          else if (pj.status === 'expired' || pj.status === 'consumed') { stopPoll(); setStatus('expired') }
        } catch { /* transient network — keep polling */ }
      }, 2500)
    } catch {
      setErrText('Could not reach the server.')
      setStatus('error')
    }
  }, [])

  useEffect(() => { start(); return stopPoll }, [start])

  const copy = async () => {
    try { await navigator.clipboard.writeText(approveUrl); setCopied(true); setTimeout(() => setCopied(false), 1600) } catch {}
  }

  const submitOtp = async () => {
    if (otp.trim().length < 4) { setOtpErr('Enter the code.'); return }
    setOtpBusy(true); setOtpErr('')
    try {
      const r = await fetch('/api/controlekamer/otp', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: tokenRef.current, code: otp.trim() }),
      })
      const j = await r.json()
      if (r.ok && j.status === 'approved') { setStatus('approved'); setTimeout(() => window.location.reload(), 500) }
      else if (r.status === 410) { setStatus('expired') }
      else { setOtpErr(j.error === 'invalid_code' ? 'Wrong code. Try again.' : 'Verification failed.') }
    } catch { setOtpErr('Network error.') }
    finally { setOtpBusy(false) }
  }

  return (
    <div className="ck ck-gate">
      <style dangerouslySetInnerHTML={{ __html: CK_CSS }} />
      <div className="ck-gate-card">
        <div className="ck-gate-side">
          <div className="ck-eyebrow">SecretXperience · Content24</div>
          <h1 className="ck-serif ck-gate-title">Control Room</h1>
          <p className="ck-lede">
            Secured access. Scan the QR code with your phone and approve this device to open the
            control room on this desktop.
          </p>
          <ol className="ck-steps">
            <li><span>1</span> Scan the QR code with your phone camera</li>
            <li><span>2</span> Sign in as admin on your phone</li>
            <li><span>3</span> Compare the code &amp; tap <b>Approve</b></li>
          </ol>
          <div className="ck-shield">
            <svg viewBox="0 0 24 24" className="ck-ic"><path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/></svg>
            Approved from your phone · no password needed on this desktop
          </div>
          <a className="ck-linkbtn" href="/login?next=%2Fcontrolekamer">Already an admin? Sign in to open it directly →</a>
        </div>

        <div className="ck-gate-qr">
          {status === 'loading' && <div className="ck-qr-box ck-skeleton" aria-label="Loading" />}

          {status === 'pending' && (
            <>
              <div className="ck-qr-box" dangerouslySetInnerHTML={{ __html: qrSvg }} />
              <div className="ck-code-label">Verification code</div>
              <div className="ck-code">{code}</div>
              <div className="ck-hint">Waiting for approval from your phone…</div>
              <div className="ck-dots"><i /><i /><i /></div>
              <button className="ck-linkbtn" onClick={copy}>{copied ? 'Copied ✓' : 'Copy approval link'}</button>
            </>
          )}

          {status === 'awaiting_otp' && (
            <div className="ck-otp">
              <svg viewBox="0 0 24 24" className="ck-state-ic" style={{ color: 'var(--core)' }}><rect x="5" y="2" width="14" height="20" rx="3"/><path d="M11 18h2"/></svg>
              <div className="ck-code-label">SMS verification</div>
              <div className="ck-hint">We sent a code to {phoneHint || 'your phone'}.</div>
              <input
                className="ck-otp-input" inputMode="numeric" autoFocus maxLength={8}
                placeholder="______" value={otp}
                onChange={e => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                onKeyDown={e => { if (e.key === 'Enter') submitOtp() }}
              />
              {otpErr && <div className="ck-otp-err">{otpErr}</div>}
              <button className="ck-btn" onClick={submitOtp} disabled={otpBusy}>{otpBusy ? 'Checking…' : 'Confirm'}</button>
              <button className="ck-linkbtn" onClick={start}>Request a new code</button>
            </div>
          )}

          {status === 'approved' && (
            <div className="ck-state ck-ok">
              <svg viewBox="0 0 24 24" className="ck-state-ic"><path d="M20 6L9 17l-5-5"/></svg>
              <div>Approved. Opening…</div>
            </div>
          )}

          {status === 'denied' && (
            <div className="ck-state ck-bad">
              <svg viewBox="0 0 24 24" className="ck-state-ic"><path d="M18 6L6 18M6 6l12 12"/></svg>
              <div>Access was denied on the phone.</div>
              <button className="ck-btn" onClick={start}>Try again</button>
            </div>
          )}

          {(status === 'expired' || status === 'error') && (
            <div className="ck-state">
              <svg viewBox="0 0 24 24" className="ck-state-ic"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
              <div>{status === 'expired' ? 'The code has expired.' : (errText || 'Something went wrong.')}</div>
              <button className="ck-btn" onClick={start}>New code</button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
