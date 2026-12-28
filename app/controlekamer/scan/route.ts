import { headers } from 'next/headers'
import { controlRoomAccess } from '../../lib/controlRoomAccess'
import { CANONICAL_ORIGIN, isMirrorHost } from '../../lib/domains'
import { SX_SCAN_HTML } from './appHtml'

export const dynamic = 'force-dynamic'

// SX Scan: an offline contact archive that reads screenshots with on-device OCR.
// Only the program is served from here; contacts, screenshots and the passphrase never
// leave the browser (encrypted IndexedDB). The page itself is sx-scan/app.html.
const LOCKED = `<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1"><meta name=robots content="noindex,nofollow"><title>SX Scan · Control Room</title>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#191930;color:#fff;font:16px/1.5 system-ui,sans-serif"><main style="max-width:420px;padding:28px;text-align:center">
<h1 style="font-size:24px;margin:0 0 10px">SX Scan</h1><p style="color:#c6c6dc;margin:0 0 22px">This tool is part of the Control Room. Sign in as an admin to open it.</p>
<p><a style="display:inline-block;background:#713ac8;color:#fff;padding:12px 18px;border-radius:10px;text-decoration:none;font-weight:600" href="/login?next=%2Fcontrolekamer%2Fscan">Sign in</a></p>
<p><a style="color:#c6c6dc" href="/controlekamer">Open the Control Room</a></p></main></body></html>`

export async function GET(req: Request) {
  const h = headers()
  const host = h.get('host')

  // The archive lives in this origin's browser storage, so the tool must always be
  // opened on the same domain — a mirror would silently start a second, empty archive.
  if (isMirrorHost(host)) return Response.redirect(`${CANONICAL_ORIGIN}/controlekamer/scan`, 307)

  const base = { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow' }
  if (!(await controlRoomAccess())) return new Response(LOCKED, { status: 401, headers: base })

  const proto = h.get('x-forwarded-proto') || new URL(req.url).protocol.replace(':', '')
  const o = `${proto}://${host}`
  // The page may load its own OCR files and nothing else: no other host, no API route.
  const csp = [
    `default-src 'none'`,
    `script-src 'unsafe-inline' 'wasm-unsafe-eval' blob: ${o}/sx-scan/`,
    `style-src 'unsafe-inline'`,
    `worker-src blob: ${o}/controlekamer/scan/`,
    `manifest-src ${o}/sx-scan/`,
    `img-src blob: data: ${o}/sx-scan/`,
    `connect-src blob: data: ${o}/sx-scan/`,
    `form-action 'none'`,
    `base-uri 'none'`,
    `frame-ancestors 'none'`,
  ].join('; ')

  // x-sx-scan lets the service worker tell the real page from the sign-in notice
  // before it stores a copy for offline use.
  return new Response(SX_SCAN_HTML, { headers: { ...base, 'content-security-policy': csp, 'x-sx-scan': '1' } })
}
