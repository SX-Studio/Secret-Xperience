// Turns nieuwszoeker/app.html into a TypeScript module the /controlekamer/nieuws route can import.
// A route handler cannot be relied on to read a loose file from disk on Vercel, and the page
// must not sit in /public (it is served only behind the control-room gate).
// Runs automatically before every build (npm "prebuild"); run it by hand after editing app.html.
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const html = readFileSync(path.join(root, 'nieuwszoeker/app.html'), 'utf8')
const out = `// GENERATED from nieuwszoeker/app.html by scripts/build-nieuwszoeker.mjs — do not edit by hand.\nexport const NIEUWSZOEKER_HTML: string = ${JSON.stringify(html).replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029')}\n`
writeFileSync(path.join(root, 'app/controlekamer/nieuws/appHtml.ts'), out)
console.log(`nieuwszoeker: wrote appHtml.ts (${html.length} chars)`)
