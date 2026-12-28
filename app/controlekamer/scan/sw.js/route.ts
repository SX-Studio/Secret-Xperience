export const dynamic = 'force-static'

// Service worker for SX Scan (scope /controlekamer/scan). It keeps a copy of the page
// and the OCR files so the installed shortcut opens without a connection, and it
// receives screenshots shared from the phone's gallery. It holds no secrets, so it is
// not behind the gate; it only ever stores the page when the server marked it x-sx-scan.
const SW = `
const V = 'sx-scan-v1', PAGE = '/controlekamer/scan', SHARED = 'sx-scan-shared';
const ASSETS = ['tesseract.min.js', 'worker.min.js', 'nld.traineddata.gz', 'fra.traineddata.gz', 'eng.traineddata.gz', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'].map(n => '/sx-scan/' + n);
const isApp = r => r && r.ok && r.headers.get('x-sx-scan') === '1';
const livePage = () => fetch(PAGE, { cache: 'no-store', credentials: 'same-origin' });

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(V), r = await livePage();
  if (!isApp(r)) throw new Error('SX Scan: not signed in');
  await c.put(PAGE, r);
  await c.addAll(ASSETS);
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('sx-scan-v') && k !== V) await caches.delete(k);
  await self.clients.claim();
})()));

// Online: always ask the server, so the control-room gate and new versions apply.
// Offline or slow: open the stored copy.
async function page() {
  const c = await caches.open(V);
  try {
    const r = await Promise.race([livePage(), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 4000))]);
    if (isApp(r)) c.put(PAGE, r.clone());
    return r;
  } catch {
    return (await c.match(PAGE, { ignoreVary: true })) || Response.error();
  }
}

// Android "Share" from the gallery posts the pictures here. They are parked in this
// browser's cache until the archive is unlocked; nothing is sent to the server.
async function share(req) {
  try {
    const form = await req.formData(), c = await caches.open(SHARED);
    let i = Date.now();
    for (const f of form.getAll('images')) {
      const ext = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' }[f && f.type];
      if (!ext || !f.size) continue;
      const name = /\\.(png|jpe?g|webp)$/i.test(f.name || '') ? f.name : 'gedeeld-' + i + '.' + ext;
      await c.put(PAGE + '/shared/' + i++, new Response(f, { headers: { 'content-type': f.type, 'x-name': encodeURIComponent(name) } }));
    }
  } catch {}
  return Response.redirect(PAGE + '?shared=1', 303);
}

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return;
  if (e.request.method === 'POST' && u.pathname === PAGE + '/share') return e.respondWith(share(e.request));
  if (e.request.method !== 'GET') return;
  if (u.pathname === PAGE) return e.respondWith(page());
  if (u.pathname.startsWith('/sx-scan/')) return e.respondWith(caches.match(u.pathname, { ignoreVary: true }).then(r => r || fetch(e.request)));
});
`

export function GET() {
  return new Response(SW, {
    headers: {
      'content-type': 'application/javascript; charset=utf-8',
      'cache-control': 'no-cache',
      // The page is /controlekamer/scan (no trailing slash), one level above this script.
      'service-worker-allowed': '/controlekamer/scan',
    },
  })
}
