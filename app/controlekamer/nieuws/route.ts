import { controlRoomAccess } from '../../lib/controlRoomAccess'
import { NIEUWSZOEKER_HTML } from './appHtml'

export const dynamic = 'force-dynamic'

// 18+ Nieuwszoeker: the demo edition of the news finder (archive samples, changes last one session).
// The live edition runs as a local program from the zip; nothing here talks to a server.
// The page itself is nieuwszoeker/app.html.
const LOCKED = `<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1"><meta name=robots content="noindex,nofollow"><title>18+ Nieuwszoeker · Control Room</title>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#191930;color:#fff;font:16px/1.5 system-ui,sans-serif"><main style="max-width:420px;padding:28px;text-align:center">
<h1 style="font-size:24px;margin:0 0 10px">18+ Nieuwszoeker</h1><p style="color:#c6c6dc;margin:0 0 22px">This tool is part of the Control Room. Sign in as an admin to open it.</p>
<p><a style="display:inline-block;background:#713ac8;color:#fff;padding:12px 18px;border-radius:10px;text-decoration:none;font-weight:600" href="/login?next=%2Fcontrolekamer%2Fnieuws">Sign in</a></p>
<p><a style="color:#c6c6dc" href="/controlekamer">Open the Control Room</a></p></main></body></html>`

export async function GET() {
  const base = { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow' }
  if (!(await controlRoomAccess())) return new Response(LOCKED, { status: 401, headers: base })

  // Inline script and styles only; no requests to any host (the demo never fetches).
  const csp = [
    `default-src 'none'`,
    `script-src 'unsafe-inline'`,
    `style-src 'unsafe-inline'`,
    `img-src data:`,
    `form-action 'none'`,
    `base-uri 'none'`,
    `frame-ancestors 'none'`,
  ].join('; ')

  return new Response(NIEUWSZOEKER_HTML, { headers: { ...base, 'content-security-policy': csp } })
}
