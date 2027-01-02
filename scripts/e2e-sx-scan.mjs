// End-to-end check of SX Scan (/controlekamer/scan) in a real browser: gate, archive, text recognition,
// the parser, cards, export, back-up and restore, passphrase change, auto-lock, phone layout, install,
// offline use, the Android share target, folder import and "Originelen wissen".
//
// Not part of the build. It needs Playwright with Chromium (not a dependency of this repo) and a local
// production server whose INTERNAL_SECRET you pass on, so the script can mint a control-room grant:
//
//   npm run build && INTERNAL_SECRET=local-test npx next start -p 3000
//   INTERNAL_SECRET=local-test node scripts/e2e-sx-scan.mjs            (BASE=http://localhost:3000 by default)
//
// Every person, number and address in the test images is made up (example domains). Nothing leaves the machine.
import { createRequire } from 'node:module'
import crypto from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const require = createRequire(import.meta.url)
const { chromium, devices } = require('playwright')

const BASE = (process.env.BASE || 'http://localhost:3000').replace(/\/$/, '')
const SECRET = process.env.INTERNAL_SECRET
if (!SECRET) { console.error('Set INTERNAL_SECRET to the value the local server runs with.'); process.exit(2) }
const PAGE = BASE + '/controlekamer/scan'
const PASS = 'correct horse battery staple', PASS2 = 'a second long passphrase'
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sx-scan-e2e-'))
const fx = n => path.join(dir, n)

let failed = 0, passed = 0
const ok = (name, cond, detail = '') => { cond ? passed++ : failed++; console.log(`${cond ? '  ok  ' : 'FAIL  '}${name}${cond || detail === '' ? '' : '  →  ' + (typeof detail === 'string' ? detail : JSON.stringify(detail))}`) }
const section = t => console.log('\n' + t)

const b64url = b => Buffer.from(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
function grant() { const p = b64url(JSON.stringify({ sub: 'e2e', exp: Date.now() + 3600e3 })); return p + '.' + b64url(crypto.createHmac('sha256', SECRET).update(p).digest()) }

// ---------- test images ----------
const bar = `<div style="display:flex;justify-content:space-between;font-size:30px;padding:0 0 30px"><span>9:41</span><span>4G 87%</span></div>`
const images = {
  'nl-escort.png': [1080, 0, 'font:38px/1.6 Arial', `<h1>Lotte de Vries</h1><p>Escort & privé-ontvangst in Antwerpen</p><p>Stad: Antwerpen</p><p>Bel of WhatsApp: 0470 12 34 56</p><p>E-mail: lotte@voorbeeld.example.be</p><p>www.lotte-voorbeeld.be</p><p>Instagram @lotte.voorbeeld</p><p>Beschikbaar op afspraak, discreet en verzorgd.</p>`],
  'nl-dup.png': [1080, 0, 'font:38px/1.6 Arial', `<h1>Lotte V.</h1><p>Nieuw nummer hetzelfde: 0470/12.34.56</p><p>Regio: Gent</p><p>lotte-voorbeeld.be</p>`],
  'small-text.png': [720, 0, 'font:15px/1.6 Arial', `<b>Naam: Sanne Jacobs</b><br>Bedrijf: Studio Voorbeeld<br>Plaats: Leuven<br>Tel 016 55 01 99<br>sanne@studio-voorbeeld.example.be<br>Evenementen en festivals`],
  'fr-photographe.jpg': [1080, 0, 'font:38px/1.6 Arial;background:#fdf6ee', `<h1>Camille Dubois</h1><p>Photographe boudoir à Bruxelles</p><p>Ville: Bruxelles</p><p>Téléphone: +32 2 555 01 23</p><p>camille@exemple-studio.be</p><p>https://www.exemple-studio.be/portfolio</p><p>Séances sur rendez-vous uniquement.</p>`],
  'en-creator-dark.webp': [1170, 0, 'font:38px/1.6 Arial;background:#15151f;color:#f2f2f7', `<h1>Riley Morgan</h1><p>Content creator</p><p>City: Rotterdam</p><p>+31 6 12345678</p><p>riley@example-creator.com</p><p>onlyfans.com/rileyexample</p><p>@riley.example</p><p>Bookings and collabs by email.</p>`],
  'insta-profiel.png': [1080, 0, 'font:34px/1.5 Arial', bar + `<div style="font-weight:bold;font-size:40px">noor.voorbeeld</div><div style="display:flex;gap:60px;margin:40px 0"><span><b>128</b><br>berichten</span><span><b>12,4K</b><br>volgers</span><span><b>310</b><br>volgend</span></div><b>Noor Peeters</b><br>Fotograaf · boudoir & portret<br>Gent<br>Boekingen: noor@voorbeeld-foto.example.be<br>WhatsApp 0471 22 33 44 / 09 555 01 02<br>linktr.ee/noorvoorbeeld<div style="margin-top:40px;display:flex;gap:20px"><span style="background:#eee;padding:16px 60px">Volgen</span><span style="background:#eee;padding:16px 60px">Bericht</span></div>`],
  'club-2-nummers.jpg': [1080, 0, 'font:36px/1.6 Georgia', bar + `<h2 style="margin:0">Club Voorbeeld</h2>Nachtclub & evenementenlocatie<br>Stationsstraat 12, 2000 Antwerpen<br>Tel: 03 555 01 10 - 0470 55 01 20<br>info@clubvoorbeeld.example.be<br>www.clubvoorbeeld.example.be<br>Open vr & za vanaf 22u00<br>Vanaf 15/01/2027`],
  'laag-contrast.jpg': [1080, 0, 'font:32px/1.6 Arial;color:#8a8a99;background:#dcdce6', `<b>Tom Willems</b><br>Chauffeur & dienstverlener<br>Regio: Brugge<br>+32 475 66 77 88<br>tom.willems@voorbeeld.example.be`],
  'FOTO.PNG': [900, 0, 'font:36px/1.6 Arial', `<b>Eva Maes</b><br>Actrice<br>eva@voorbeeld.example.be<br>0476 11 22 33`],
  'heel-lang.png': [1080, 0, 'font:26px/1.6 Arial', `<div>9:41</div><h3>Jade Vermeulen</h3><p>Gsm: 0473 44 55 66</p>` + Array.from({ length: 170 }, (_, i) => `<p>Regel ${i + 1}: beschikbaar op afspraak, discreet en verzorgd, regio Mechelen en omstreken.</p>`).join('') + `<p>Mail: jade@voorbeeld-post.example.be</p><p>Tweede nummer: 0474 55 66 77</p><p>Plaats: Mechelen</p>`],
  'blank.png': [600, 600, 'color:#fff', ``],
}
async function makeImages(browser) {
  for (const [name, [w, h, css, html]] of Object.entries(images)) {
    const p = await browser.newPage({ viewport: { width: w, height: h || 800 } })
    await p.setContent(`<body style="margin:0;padding:50px;background:#fff;color:#111;${css}">${html}</body>`)
    const ext = name.split('.').pop().toLowerCase()
    if (ext === 'webp') {
      const png = (await p.screenshot({ fullPage: true })).toString('base64')
      const url = await p.evaluate(async d => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0); return c.toDataURL('image/webp', .92) }, png)
      fs.writeFileSync(fx(name), Buffer.from(url.split(',')[1], 'base64'))
    } else await p.screenshot({ path: fx(name), fullPage: !h, type: ext === 'jpg' ? 'jpeg' : 'png', ...(ext === 'jpg' ? { quality: 75 } : {}) })
    await p.close()
  }
  fs.copyFileSync(fx('FOTO.PNG'), fx('zonder-extensie'))       // a picture whose name says nothing
  fs.copyFileSync(fx('laag-contrast.jpg'), fx('bewaard.jfif'))  // how Windows often saves a JPEG
  fs.writeFileSync(fx('notitie.txt'), 'geen afbeelding')
  fs.writeFileSync(fx('nep.png'), 'dit is geen png')            // wrong content behind a good name
}

// ---------- helpers ----------
async function context(browser, opts = {}, signedIn = true) {
  const c = await browser.newContext({ acceptDownloads: true, ...opts })
  if (signedIn) await c.addCookies([{ name: 'sx_ck_grant', value: grant(), url: BASE }])
  return c
}
function watch(page) {
  const log = [], dialogs = []
  page.on('console', m => { if (m.type() === 'error') log.push('console: ' + m.text()) })
  page.on('pageerror', e => log.push('pageerror: ' + e.message))
  page.on('response', r => { if (r.status() >= 400) log.push(`http ${r.status()} ${r.url()}`) })
  page.answer = () => true
  page.on('dialog', async d => { dialogs.push(d.message()); const a = page.answer(d); d.type() === 'prompt' ? await d.accept(typeof a === 'string' ? a : '') : a ? await d.accept() : await d.dismiss() })
  return { log, dialogs }
}
const gateReady = p => p.waitForFunction(() => document.getElementById('go') && !document.getElementById('go').disabled, null, { timeout: 20000 })
const home = p => p.waitForSelector('#home:not([hidden])', { timeout: 30000 })
const closed = (p, id = 'edit') => p.waitForSelector(`#${id}:not([open])`, { state: 'attached', timeout: 10000 })
async function unlock(p, pass = PASS) { await gateReady(p); await p.fill('#pw', pass); if (await p.isVisible('#pw2')) await p.fill('#pw2', pass); await p.click('#go'); await home(p) }
async function open(p, pass = PASS) { await p.goto(PAGE); await unlock(p, pass) }
async function scanDone(p, timeout = 300000) { await p.waitForFunction(() => !busy && /nieuwe fiches ·/.test(document.getElementById('info').textContent), null, { timeout }); return (await p.textContent('#info')).replace(/\n/g, ' | ') }
async function scan(p, names, lang = 'nld') {
  await p.selectOption('#lang', lang); await p.check('#permit'); await p.evaluate(() => document.getElementById('info').textContent = '')
  await p.setInputFiles('#files', names.map(fx)); return scanDone(p)
}
const card = (p, file) => p.evaluate(f => { const r = rows.find(r => r.file === f); return r && { ...r, photo: r.photo ? r.photo.length : 0, raw: temp.get(r.id)?.text || '' } }, file)
const openCard = async (p, text) => { await p.click(`#cards button.card:has-text("${text}")`); await p.waitForSelector('#edit[open]') }
const download = async (p, sel, name) => { const [d] = await Promise.all([p.waitForEvent('download'), p.click(sel)]); const f = fx(name); await d.saveAs(f); return { file: f, suggested: d.suggestedFilename() } }

// ---------- the run ----------
const browser = await chromium.launch()
try {
  await makeImages(browser)

  section('Gate')
  {
    const c = await context(browser, {}, false), p = await c.newPage(), r = await p.goto(PAGE)
    ok('signed out: 401 with a sign-in notice', r.status() === 401 && /Sign in/.test(await p.textContent('body')))
    ok('signed out: no app markup, not marked for the offline copy', !r.headers()['x-sx-scan'] && !(await p.$('#login')))
    ok('sign-in link returns to the tool', (await p.getAttribute('a[href^="/login"]', 'href')) === '/login?next=%2Fcontrolekamer%2Fscan')
    await c.close()
    const c2 = await context(browser), p2 = await c2.newPage(), r2 = await p2.goto(PAGE), csp = r2.headers()['content-security-policy'] || ''
    ok('with a grant: 200 and marked x-sx-scan', r2.status() === 200 && r2.headers()['x-sx-scan'] === '1')
    ok('CSP: nothing but its own OCR files', /default-src 'none'/.test(csp) && /connect-src blob: data: \S+\/sx-scan\/;/.test(csp) && /form-action 'none'/.test(csp), csp)
    ok('never cached, never indexed', r2.headers()['cache-control'] === 'no-store' && /noindex/.test(r2.headers()['x-robots-tag'] || ''))
    await c2.close()
  }

  const c = await context(browser), p = await c.newPage(), w = watch(p)
  section('Archive')
  await p.goto(PAGE); await gateReady(p)
  ok('new archive: asks to repeat the passphrase, offers restore', await p.isVisible('#pw2') && await p.isVisible('#recovery') && /Maak je archief aan/.test(await p.textContent('#title')))
  await p.fill('#pw', PASS); await p.fill('#pw2', PASS + 'x'); await p.click('#go'); await p.waitForFunction(() => document.getElementById('err').textContent)
  ok('mismatching passphrases are refused', /verschillen/.test(await p.textContent('#err')) && !(await p.isVisible('#home')))
  await unlock(p)
  ok('archive created and opened', await p.isVisible('#home') && /0 opgeslagen/.test(await p.textContent('#stats')))

  section('Parser (text → fields)')
  const parse = t => p.evaluate(t => parse(t), t)
  const eq = async (name, text, field, want) => { const v = (await parse(text))[field]; ok(name, v === want, { got: v, want }) }
  await eq('two numbers, dash between', 'Tel: 03 555 01 10 - 0470 55 01 20', 'tel', '03 555 01 10\n0470 55 01 20')
  await eq('two numbers, slash between', 'WhatsApp 0471 22 33 44 /09 555 01 02', 'tel', '0471 22 33 44\n09 555 01 02')
  await eq('two numbers, only a space between', 'Bel 0470 12 34 56 0471 98 76 54', 'tel', '0470 12 34 56\n0471 98 76 54')
  await eq('slash inside one number stays one number', '0470/12.34.56', 'tel', '0470/12.34.56')
  await eq('slash + leading zero inside one number', 'Gsm 0470/01.23.45', 'tel', '0470/01.23.45')
  await eq('+32 (0)…', '+32 (0)470 12 34 56', 'tel', '+32 (0)470 12 34 56')
  await eq('international with a 0x pair', '+32 470 12 34 05', 'tel', '+32 470 12 34 05')
  await eq('0032…', 'Bel 0032470123456 nu', 'tel', '0032470123456')
  await eq('Dutch mobile', '06-12345678', 'tel', '06-12345678')
  await eq('French mobile', '+33 6 12 34 56 78', 'tel', '+33 6 12 34 56 78')
  await eq('number and international number', '0470 12 34 56 +32 2 555 01 23', 'tel', '0470 12 34 56\n+32 2 555 01 23')
  await eq('a date is not a number', 'Vanaf 15/01/2027 en 01-02-2027', 'tel', '')
  await eq('postcode and hours are not numbers', 'Open 22u00, 150 euro, 2000 Antwerpen', 'tel', '')
  await eq('e-mail with a gap before @', 'E-mail: lotte @voorbeeld.example.be', 'email', 'lotte@voorbeeld.example.be')
  await eq('e-mail with a gap after @', 'lotte@ voorbeeld.be', 'email', 'lotte@voorbeeld.be')
  await eq('e-mail with gaps on both sides', 'info @ clubvoorbeeld.be', 'email', 'info@clubvoorbeeld.be')
  await eq('…and its domain is not also a website', 'E-mail: lotte @voorbeeld.example.be', 'web', '')
  await eq('plain e-mail', 'Boekingen: noor@voorbeeld-foto.example.be', 'email', 'noor@voorbeeld-foto.example.be')
  await eq('profile name stays a profile name', 'Instagram @lotte.voorbeeld', 'social', '@lotte.voorbeeld')
  await eq('profile name after a network word is no e-mail', 'Instagram @lotte.be', 'email', '')
  await eq('profile name after a filler word is no e-mail', 'Volg ons op @club.be', 'email', '')
  await eq('link-in-bio address', 'linktr.ee/noorvoorbeeld', 'web', 'linktr.ee/noorvoorbeeld')
  await eq('website, trailing full stop dropped', 'Meer info op www.voorbeeld.be.', 'web', 'www.voorbeeld.be')
  await eq('private link kept internal', 'onlyfans.com/rileyexample', 'privé', 'onlyfans.com/rileyexample')
  await eq('a web address is not a name', 'www.clubvoorbeeld.example.be\nAnna Peeters', 'naam', 'Anna Peeters')
  await eq('a profile name is not a name', 'noor.voorbeeld\nvolgers\nvolgend\nNoor Peeters', 'naam', 'Noor Peeters')
  await eq('initials are still a name', 'Lotte V.\n0470 12 34 56', 'naam', 'Lotte V.')
  await eq('labelled name wins', 'Iets Anders\nNaam: Sanne Jacobs', 'naam', 'Sanne Jacobs')
  await eq('category from the text', 'Photographe boudoir à Bruxelles', 'categorie', 'Fotografen')

  section('Text recognition')
  let info = await scan(p, ['nl-escort.png', 'nl-dup.png', 'small-text.png', 'blank.png'])
  ok('Dutch batch: 3 cards, the empty image reported', /^3 nieuwe fiches · 0 al aanwezig · 1 fouten/.test(info) && /blank\.png/.test(info), info)
  let r = await card(p, 'nl-escort.png')
  ok('Dutch ad: name, town, number, category', r.naam === 'Lotte de Vries' && r.plaats === 'Antwerpen' && r.tel === '0470 12 34 56' && r.categorie === 'Escortes & privéontvangst', r)
  ok('Dutch ad: e-mail survives recognition', r.email === 'lotte@voorbeeld.example.be', { email: r.email, raw: r.raw.match(/.*@.*/g) })
  ok('Dutch ad: website and profile name', r.web === 'www.lotte-voorbeeld.be' && r.social === '@lotte.voorbeeld', r)
  r = await card(p, 'small-text.png')
  ok('small print: labelled fields', r.naam === 'Sanne Jacobs' && r.bedrijf === 'Studio Voorbeeld' && r.plaats === 'Leuven' && r.tel === '016 55 01 99' && r.email === 'sanne@studio-voorbeeld.example.be', r)
  info = await scan(p, ['fr-photographe.jpg'], 'fra'); r = await card(p, 'fr-photographe.jpg')
  ok('French JPEG', r?.naam === 'Camille Dubois' && r.plaats === 'Bruxelles' && r.tel === '+32 2 555 01 23' && r.email === 'camille@exemple-studio.be' && r.categorie === 'Fotografen', r || info)
  info = await scan(p, ['en-creator-dark.webp'], 'eng'); r = await card(p, 'en-creator-dark.webp')
  ok('English WebP, light on dark', r?.naam === 'Riley Morgan' && r.tel === '+31 6 12345678' && r.email === 'riley@example-creator.com' && r['privé'] === 'onlyfans.com/rileyexample' && r.web === '', r || info)
  info = await scan(p, ['insta-profiel.png', 'club-2-nummers.jpg', 'laag-contrast.jpg', 'FOTO.PNG'])
  r = await card(p, 'insta-profiel.png')
  ok('profile page: the person, not the profile name or a counter', r?.naam === 'Noor Peeters', r?.naam)
  ok('profile page: both numbers, e-mail, link', r?.tel === '0471 22 33 44\n09 555 01 02' && r.email === 'noor@voorbeeld-foto.example.be' && r.web === 'linktr.ee/noorvoorbeeld', r)
  r = await card(p, 'club-2-nummers.jpg')
  ok('ad with two numbers on one line', r?.tel === '03 555 01 10\n0470 55 01 20' && r.email === 'info@clubvoorbeeld.example.be' && r.categorie === 'Locaties & clubs', r)
  ok('ad: the web address is not used as the name', r?.naam === '' && r.web === 'www.clubvoorbeeld.example.be', r)
  r = await card(p, 'laag-contrast.jpg'); ok('low contrast JPEG', r?.naam === 'Tom Willems' && r.tel === '+32 475 66 77 88' && r.email === 'tom.willems@voorbeeld.example.be', r)
  r = await card(p, 'FOTO.PNG'); ok('upper-case extension', r?.naam === 'Eva Maes' && r.tel === '0476 11 22 33', r)

  section('Long scrolling capture')
  const size = await p.evaluate(async d => { const i = await createImageBitmap(await (await fetch(d)).blob()); return [i.width, i.height] }, 'data:image/png;base64,' + fs.readFileSync(fx('heel-lang.png')).toString('base64')).catch(() => null)
  info = await scan(p, ['heel-lang.png']); r = await card(p, 'heel-lang.png')
  ok(`read without an error (${size ? size.join('×') : 'size n/a'} px)`, /^1 nieuwe fiches · 0 al aanwezig · 0 fouten/.test(info), info)
  ok('top and bottom of the capture both read', r?.naam === 'Jade Vermeulen' && r.plaats === 'Mechelen' && r.tel === '0473 44 55 66\n0474 55 66 77' && r.email === 'jade@voorbeeld-post.example.be', r && { naam: r.naam, plaats: r.plaats, tel: r.tel, email: r.email, conf: r.conf })
  const seen = new Set((r?.raw.match(/Regel \d+/g) || [])).size
  ok('every line in between read (170)', seen >= 168, seen)
  ok('recognition quality stays high', r?.conf >= 85, r?.conf)

  section('Files that are not what they seem')
  info = await scan(p, ['zonder-extensie', 'bewaard.jfif', 'notitie.txt', 'nep.png'])
  ok('same picture under another name is recognised as already present', /0 nieuwe fiches · 2 al aanwezig · 2 fouten/.test(info), info)
  ok('text file and fake PNG are reported, not fatal', /notitie\.txt/.test(info) && /nep\.png/.test(info), info)
  await p.evaluate(() => { for (const r of rows) temp.delete(r.id) })   // forget this session's sources
  info = await scan(p, ['zonder-extensie', 'bewaard.jfif'])
  ok('a picture is accepted by content: no extension, .jfif', /0 nieuwe fiches · 2 al aanwezig · 0 fouten/.test(info) && await p.evaluate(() => [...temp.values()].filter(v => /zonder-extensie|bewaard\.jfif/.test(v.file.name)).length === 2), info)
  info = await scan(p, ['nl-escort.png', 'nl-dup.png', 'small-text.png'])   // also gives these cards their source back
  ok('scanning a known picture again adds no card', /^0 nieuwe fiches · 3 al aanwezig · 0 fouten/.test(info), info)
  await p.setInputFiles('#files', Array.from({ length: 101 }, (_, i) => ({ name: `f${i}.png`, mimeType: 'image/png', buffer: fs.readFileSync(fx('blank.png')) }))); await p.waitForTimeout(400)
  ok('more than 100 at once is refused', /maximaal 100/.test(w.dialogs.at(-1)) && !(await p.evaluate(() => busy)), w.dialogs.at(-1))

  section('Cards')
  const total = await p.evaluate(() => rows.length)
  ok('duplicate hint on a shared number', (await p.$$eval('#cards .card', a => a.filter(x => /Mogelijk dubbel/.test(x.innerText)).map(x => x.innerText.split('\n')[1]))).sort().join() === 'Lotte V.,Lotte de Vries')
  await p.selectOption('#status', { index: 4 }); ok('filter "Mogelijk dubbel"', /^2 fiches in beeld/.test(await p.textContent('#count')), await p.textContent('#count')); await p.selectOption('#status', { index: 0 })
  await p.fill('#q', 'leuven'); ok('search', /^1 fiches in beeld/.test(await p.textContent('#count'))); await p.fill('#q', '')
  await p.click('#folders button:has-text("Fotografen")'); ok('category folder', /^2 fiches in beeld/.test(await p.textContent('#count')), await p.textContent('#count')); await p.click('#folders button:has-text("Alle contacten")')
  await openCard(p, 'Sanne Jacobs')
  ok('card shows source image, recognised text and quality', await p.isVisible('#preview') && /Sanne Jacobs/.test(await p.textContent('#raw')) && /Tekstherkenning \d+% \(indicatie\)/.test(await p.textContent('#source')))
  await p.check('#publish'); await p.click('#save')
  ok('release without review and proof is refused', /Controleer de fiche/.test(w.dialogs.at(-1)) && await p.$eval('#edit', d => d.open))
  await p.fill('#vplaats', 'Leuven centrum')
  ok('editing a field withdraws review and release', !(await p.isChecked('#review')) && !(await p.isChecked('#publish')))
  await p.check('#review'); await p.fill('#proof', 'akkoord per e-mail 28/12'); await p.check('#publish'); for (const k of ['naam', 'tel', 'email']) await p.check('#c' + k)
  await p.click('#save'); await closed(p)
  ok('released card counted for export', /1 voor export/.test(await p.textContent('#count')) && new RegExp(`${total} opgeslagen · ${total - 1} te controleren`).test(await p.textContent('#stats')), await p.textContent('#stats'))
  const csv = fs.readFileSync((await download(p, '#csv', 'SX.csv')).file, 'utf8')
  ok('CSV: only released fields of released cards', csv === '\ufeff"naam";"bedrijf";"categorie";"tel";"email";"web";"social";"plaats";"info"\r\n"Sanne Jacobs";"";"Evenementen";"016 55 01 99";"sanne@studio-voorbeeld.example.be";"";"";"";""', csv)
  const json = JSON.parse(fs.readFileSync((await download(p, '#json', 'SX.json')).file, 'utf8'))
  ok('JSON: same selection', JSON.stringify(json) === JSON.stringify([{ categorie: 'Evenementen', naam: 'Sanne Jacobs', tel: '016 55 01 99', email: 'sanne@studio-voorbeeld.example.be' }]), json)
  await p.click('#add'); await p.fill('#vnaam', 'Handmatig Contact'); await p.fill('#vtel', '=0499 00 11 22'); await p.click('#save'); await closed(p)
  ok('manual card added on top', (await p.$eval('#cards .card', x => x.innerText)).includes('Handmatig Contact'))
  // photo cut-out from the source image
  await openCard(p, 'Lotte de Vries'); await p.click('#photos summary'); await p.check('#rights')
  await p.locator('#preview').scrollIntoViewIfNeeded(); let bb = await p.locator('#preview').boundingBox()
  await p.mouse.move(bb.x + 30, bb.y + 30); await p.mouse.down(); await p.mouse.move(bb.x + 200, bb.y + 160, { steps: 5 })
  const rect = await p.locator('#rect').boundingBox()
  ok('selection frame follows the pointer', rect && Math.abs(rect.x - (bb.x + 30)) < 4 && Math.abs(rect.y - (bb.y + 30)) < 4 && Math.abs(rect.width - 170) < 6 && Math.abs(rect.height - 130) < 6, { rect, bb })
  await p.mouse.up(); ok('cut-out becomes the archive photo', await p.evaluate(() => photo.startsWith('data:image/jpeg')) && await p.isVisible('#portrait'))
  await p.check('#review'); await p.click('#next'); await p.waitForTimeout(500)
  // "Lotte de Vries" is the last card in view: the next unchecked card is above it
  ok('"Opslaan en volgende" continues with an unchecked card above when none is left below', await p.$eval('#edit', d => d.open) && (await p.inputValue('#vnaam')) !== 'Lotte de Vries', await p.inputValue('#vnaam'))
  if (await p.$eval('#edit', d => d.open)) await p.click('#close')
  await closed(p)
  await openCard(p, 'Handmatig Contact'); await p.click('#del'); await closed(p)
  ok('card deleted after confirmation', /wissen\?/.test(w.dialogs.at(-1)) && await p.evaluate(() => !rows.some(r => r.naam === 'Handmatig Contact')))

  section('Back-up, lock, restore, passphrase')
  ok('reminder before the first back-up', /Nog geen back-up/.test(await p.textContent('#remind')))
  const bk = await download(p, '#backup', 'first.sx'), bkText = fs.readFileSync(bk.file, 'utf8')
  ok('back-up downloaded, reminder cleared', /^SX-\d+\.sx$/.test(bk.suggested) && /actueel/.test(await p.textContent('#remind')))
  ok('back-up holds no readable contact data', !/Lotte|Sanne|0470|voorbeeld|Antwerpen/.test(bkText) && Object.keys(JSON.parse(bkText)).join() === 'salt,rev,iv,data')
  ok('browser storage holds no readable contact data', await p.evaluate(() => new Promise(done => { const q = indexedDB.open('SXScan_local_v1'); q.onsuccess = () => { const g = q.result.transaction('data').objectStore('data').getAll(); g.onsuccess = () => done(!/Lotte|Sanne|0470|voorbeeld|Antwerpen/.test(JSON.stringify(g.result))) } })))
  const before = await p.evaluate(() => rows.length)
  await p.click('#lock'); await gateReady(p)
  ok('locking warns about unchecked cards losing their source', /ongecontroleerde fiche/.test(w.dialogs.at(-1)), w.dialogs.at(-1))
  ok('locked: unlock form without a repeat field or restore', /Ontgrendel/.test(await p.textContent('#title')) && !(await p.isVisible('#pw2')) && !(await p.isVisible('#repeat')) && !(await p.isVisible('#recovery')))
  await p.fill('#pw', 'not the passphrase!'); await p.click('#go'); await p.waitForFunction(() => document.getElementById('err').textContent)
  ok('wrong passphrase refused', /Openen mislukt/.test(await p.textContent('#err')) && !(await p.isVisible('#home')))
  await unlock(p)
  ok('right passphrase opens the same archive', await p.evaluate(() => rows.length) === before)
  await openCard(p, 'Lotte de Vries')
  ok('after a lock: source gone, archive photo kept', !(await p.isVisible('#preview')) && /Geen tijdelijke tekst/.test(await p.textContent('#raw')) && await p.isVisible('#portrait')); await p.click('#close'); await closed(p)
  await p.click('#chpw'); await p.fill('#p0', 'wrong current pass'); await p.fill('#p1', PASS2); await p.fill('#p2', PASS2); await p.click('#pwok'); await p.waitForFunction(() => document.getElementById('pwerr').textContent)
  ok('passphrase change needs the current one', /huidige wachtzin klopt niet/.test(await p.textContent('#pwerr')))
  await p.fill('#p0', PASS); await p.click('#pwok'); await closed(p, 'pwd')
  ok('passphrase changed, new back-up asked for', /Wachtzin gewijzigd/.test(w.dialogs.at(-1)) && /maak een nieuwe back-up/.test(await p.textContent('#remind')))
  {
    const c3 = await context(browser), p3 = await c3.newPage(); watch(p3); await p3.goto(PAGE); await gateReady(p3)
    await p3.fill('#pw', PASS); await p3.click('#recovery summary'); await p3.setInputFiles('#restore', fx('first.sx')); await home(p3)
    ok('old back-up restores in an empty browser with the old passphrase', await p3.evaluate(() => rows.length) === before && /actueel/.test(await p3.textContent('#remind')))
    ok('restored card keeps its photo and review', await p3.evaluate(() => { const r = rows.find(r => r.naam === 'Lotte de Vries'); return !!r.photo && r.review }))
    await c3.close()
    const c4 = await context(browser), p4 = await c4.newPage(); watch(p4); await p4.goto(PAGE); await gateReady(p4)
    await p4.fill('#pw', PASS2); await p4.click('#recovery summary'); await p4.setInputFiles('#restore', fx('first.sx')); await p4.waitForFunction(() => document.getElementById('err').textContent)
    ok('restore with another passphrase fails cleanly', /Openen mislukt/.test(await p4.textContent('#err')) && !(await p4.isVisible('#home')))
    fs.writeFileSync(fx('rommel.sx'), 'geen back-up'); await p4.evaluate(() => document.getElementById('err').textContent = ''); await p4.setInputFiles('#restore', fx('rommel.sx')); await p4.waitForFunction(() => document.getElementById('err').textContent)
    ok('restore of a damaged file fails cleanly', /Openen mislukt/.test(await p4.textContent('#err')) && await p4.evaluate(() => new Promise(done => { const q = indexedDB.open('SXScan_local_v1'); q.onsuccess = () => { const g = q.result.transaction('data').objectStore('data').get(1); g.onsuccess = () => done(g.result === undefined) } })))
    await c4.close()
  }
  {
    const p2 = await c.newPage(); watch(p2); await open(p2, PASS2)
    await p2.click('#add'); await p2.fill('#vnaam', 'Tab Twee'); await p2.click('#save'); await closed(p2)
    await p.click('#add'); await p.fill('#vnaam', 'Tab Een'); await p.click('#save'); await p.waitForTimeout(700)
    ok('a second tab cannot silently overwrite: the stale tab is told to reopen', /Niet opgeslagen/.test(w.dialogs.at(-1)) && await p.$eval('#edit', d => d.open), w.dialogs.at(-1))
    await p2.close(); await p.click('#close'); await closed(p); await p.reload(); await unlock(p, PASS2)
    ok('after reopening, the other tab\'s card is there', await p.evaluate(() => rows.some(r => r.naam === 'Tab Twee') && !rows.some(r => r.naam === 'Tab Een')))
  }
  info = await scan(p, ['nl-dup.png'])   // gives one unchecked card a source again
  await p.evaluate(() => { idle = Date.now() - 900000 + 60000 }); await p.waitForFunction(() => document.getElementById('warn').open, null, { timeout: 5000 }).catch(() => { })
  ok('two minutes before auto-lock: warning when sources would be lost', await p.$eval('#warn', d => d.open) && /Vergrendelt bijna/.test(await p.title()))
  await p.click('#stay'); ok('"Ontgrendeld blijven" resets the timer', !(await p.$eval('#warn', d => d.open)) && await p.isVisible('#home'))
  await p.evaluate(() => { idle = Date.now() - 900001 }); await p.waitForSelector('#gate:not([hidden])', { timeout: 8000 }).catch(() => { })
  ok('auto-lock after 15 minutes without activity', await p.isVisible('#gate') && !(await p.isVisible('#home')))
  ok('no script errors or failed requests on desktop', w.log.length === 0, w.log)
  await c.close()

  section('Phone (Pixel 7): layout, install, offline, share')
  {
    const c = await context(browser, { ...devices['Pixel 7'] }), p = await c.newPage(), w = watch(p)
    const fits = () => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)
    await p.goto(PAGE); await gateReady(p); ok('gate fits the screen', await fits())
    await unlock(p)
    await Promise.race([p.evaluate(async () => { await navigator.serviceWorker.ready }), new Promise((_, no) => setTimeout(() => no(Error('service worker did not install')), 90000))])
    const cached = await p.evaluate(async () => (await (await caches.open('sx-scan-v1')).keys()).map(r => new URL(r.url).pathname))
    ok('worker stored the page and all OCR files', ['/controlekamer/scan', 'tesseract.min.js', 'worker.min.js', 'nld.traineddata.gz', 'fra.traineddata.gz', 'eng.traineddata.gz', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'].every(n => cached.some(x => x.endsWith(n))), cached)
    info = await scan(p, ['nl-escort.png', 'small-text.png']); ok('scan on the phone', /^2 nieuwe fiches · 0 al aanwezig · 0 fouten/.test(info), info)
    ok('home fits the screen', await fits())
    const gap = await p.evaluate(() => document.getElementById('drop').getBoundingClientRect().top - document.getElementById('add').getBoundingClientRect().bottom)
    ok('wrapped heading buttons do not touch the import box', gap >= 10, gap)
    await openCard(p, 'Sanne Jacobs'); const d = await p.locator('#edit').boundingBox(), v = p.viewportSize(), a = await p.locator('#save').boundingBox()
    ok('card dialog fits and keeps Opslaan in reach', await fits() && d.x >= 0 && d.x + d.width <= v.width && a && a.y + a.height <= v.height, { d, a, v }); await p.click('#close'); await closed(p)
    const cdp = await c.newCDPSession(p), man = await cdp.send('Page.getAppManifest'), inst = await cdp.send('Page.getInstallabilityErrors')
    ok('manifest valid, no installability errors', man.errors.length === 0 && inst.installabilityErrors.length === 0, { man: man.errors, inst: inst.installabilityErrors })
    const m = JSON.parse(man.data)
    ok('manifest: own scope, standalone, share target for pictures', m.scope === '/controlekamer/scan' && m.display === 'standalone' && m.share_target?.action === '/controlekamer/scan/share' && m.share_target.params.files[0].name === 'images')
    await c.setOffline(true)
    const off = await p.reload(); ok('offline: the app opens from the stored copy', off.status() === 200 && off.fromServiceWorker())
    await unlock(p); ok('offline: archive opens', /2 opgeslagen/.test(await p.textContent('#stats')))
    info = await scan(p, ['fr-photographe.jpg'], 'fra'); ok('offline: French scan', /^1 nieuwe fiches · 0 al aanwezig · 0 fouten/.test(info), info)
    info = await scan(p, ['en-creator-dark.webp'], 'eng'); ok('offline: English scan', /^1 nieuwe fiches · 0 al aanwezig · 0 fouten/.test(info), info)
    await c.setOffline(false)
    // Android's share sheet sends a multipart POST navigation to the share target
    const s = await c.newPage(), ws = watch(s); await s.goto(BASE + '/sx-scan/LICENSES.txt')
    await s.setContent(`<form method=post enctype="multipart/form-data" action="${PAGE}/share"><input type=file name=images multiple><button>go</button></form>`)
    await s.setInputFiles('input', [fx('nl-dup.png'), fx('blank.png'), fx('notitie.txt')]); await Promise.all([s.waitForNavigation(), s.click('button')])
    ok('share lands on the app', s.url() === PAGE + '?shared=1', s.url())
    await gateReady(s); ok('shared pictures wait in this browser while locked (text file dropped)', await s.evaluate(async () => (await (await caches.open('sx-scan-shared')).keys()).length) === 2)
    await unlock(s); ok('after unlocking: bar announces the waiting pictures', await s.isVisible('#sharebar') && /^2 gedeelde afbeeldingen wachten/.test(await s.textContent('#sharetext')))
    await s.click('#sharego'); await s.waitForTimeout(300)
    ok('reading them needs the processing confirmation; nothing is lost', /Bevestig eerst/.test(ws.dialogs.at(-1)) && await s.isVisible('#sharebar'))
    await s.check('#permit'); await s.click('#sharego'); info = await scanDone(s)
    ok('shared pictures read into the archive, waiting room emptied', /^1 nieuwe fiches · 0 al aanwezig · 1 fouten/.test(info) && !(await s.evaluate(() => caches.has('sx-scan-shared'))) && !(await s.isVisible('#sharebar')), info)
    await c.clearCookies(); const g = await s.goto(PAGE)
    ok('signed out while online: the gate still applies through the worker', g.status() === 401 && g.fromServiceWorker())
    ok('the sign-in notice did not replace the stored app', await s.evaluate(async () => (await (await caches.open('sx-scan-v1')).match('/controlekamer/scan', { ignoreVary: true }))?.headers.get('x-sx-scan')) === '1')
    ok('no script errors or failed requests on the phone', w.log.length === 0 && ws.log.filter(l => !/\b401\b/.test(l)).length === 0, [...w.log, ...ws.log])   // the 401 is the signed-out check above
    await c.close()
  }

  section('Folder import and "Originelen wissen"')
  {
    // A picked folder cannot be driven in an unattended browser. The browser's private file system offers the
    // same handle interface (values, getFileHandle, removeEntry, isSameEntry) and stands in for it here.
    const c = await context(browser), p = await c.newPage(), w = watch(p)
    await p.addInitScript(() => { window.showDirectoryPicker = async () => (await navigator.storage.getDirectory()).getDirectoryHandle('bron', { create: true }) })
    await open(p)
    const put = names => p.evaluate(async files => { const d = await (await navigator.storage.getDirectory()).getDirectoryHandle('bron', { create: true }); for (const [n, b64] of files) { const h = await (await d.getFileHandle(n, { create: true })).createWritable(); await h.write(Uint8Array.from(atob(b64), x => x.charCodeAt(0))); await h.close() } }, names.map(n => [n, fs.readFileSync(fx(n)).toString('base64')]))
    const left = () => p.evaluate(async () => { const d = await (await navigator.storage.getDirectory()).getDirectoryHandle('bron'), a = []; for await (const h of d.values()) a.push(h.name); return a.sort().join() })
    await put(['nl-escort.png', 'fr-photographe.jpg', 'small-text.png', 'notitie.txt'])
    await p.check('#permit'); await p.evaluate(() => document.getElementById('info').textContent = ''); await p.click('#folder'); info = await scanDone(p)
    ok('folder read: pictures only', /^3 nieuwe fiches · 0 al aanwezig · 0 fouten/.test(info), info)
    await p.click('#folder'); await p.waitForTimeout(1200); ok('same folder again: nothing new', /al ingelezen/.test(w.dialogs.at(-1)), w.dialogs.at(-1))
    await p.click('#cleanup'); await p.waitForTimeout(300); ok('nothing is deleted before cards are checked', /Geen gecontroleerde originelen/.test(w.dialogs.at(-1)))
    for (const n of ['Lotte de Vries', 'Sanne Jacobs']) { await openCard(p, n); await p.check('#review'); await p.click('#save'); await closed(p) }
    await download(p, '#backup', 'verify.sx')
    p.answer = d => d.type() === 'prompt' ? 'nee' : true
    let [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('#cleanup')]); await fc.setFiles(fx('verify.sx')); await p.waitForTimeout(1200)
    ok('without typing WIS nothing is deleted', await left() === 'fr-photographe.jpg,nl-escort.png,notitie.txt,small-text.png', await left())
    p.answer = d => d.type() === 'prompt' ? 'WIS' : true;
    [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('#cleanup')]); await fc.setFiles(fx('verify.sx')); await p.waitForFunction(() => true); await p.waitForTimeout(1500)
    ok('checked originals deleted after back-up check and WIS; the rest stays', /^2 verwijderd, 0 overgeslagen/.test(w.dialogs.at(-1)) && await left() === 'fr-photographe.jpg,notitie.txt', { last: w.dialogs.at(-1), left: await left() })
    await openCard(p, 'Camille Dubois'); await p.check('#review'); await p.click('#save'); await closed(p);
    [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('#cleanup')]); await fc.setFiles(fx('verify.sx')); await p.waitForTimeout(1000)
    ok('an outdated back-up is refused, nothing deleted', /komt niet overeen/.test(w.dialogs.at(-1)) && await left() === 'fr-photographe.jpg,notitie.txt', w.dialogs.at(-1))
    ok('no script errors', w.log.length === 0, w.log)
    await c.close()
  }
} catch (e) {
  failed++; console.log('ABORTED  ' + String(e.message || e).split('\n')[0] + '  (checks after this point did not run)')
} finally {
  await browser.close()
  fs.rmSync(dir, { recursive: true, force: true })
}
console.log(`\n${passed} passed, ${failed} failed`)
process.exit(failed ? 1 : 0)
