export const dynamic = 'force-dynamic'

// Share target of the installed SX Scan app. The service worker normally answers this
// request inside the browser. If it is not running, the pictures must not be kept:
// this handler never reads the request body and only sends the browser back to the app.
export function POST(req: Request) {
  return new Response(null, { status: 303, headers: { location: new URL('/controlekamer/scan', req.url).pathname } })
}

export function GET(req: Request) {
  return POST(req)
}
