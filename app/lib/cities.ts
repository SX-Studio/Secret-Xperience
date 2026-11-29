/**
 * City names arrive in whatever language the advertiser typed ("Antwerpen",
 * "Gent", "Brussel", "Brussels Hoofdstedelijk Gewest"). The site shows and
 * filters by one English name per city, so every filter goes through this
 * file instead of comparing raw strings.
 */

/** Canonical name → every spelling that means the same city (canonical first). */
export const CITY_ALIASES: Record<string, string[]> = {
  Brussels:    ['Brussels', 'Brussel', 'Bruxelles'],
  Antwerp:     ['Antwerp', 'Antwerpen', 'Anvers'],
  Ghent:       ['Ghent', 'Gent', 'Gand'],
  Bruges:      ['Bruges', 'Brugge'],
  'Liège':     ['Liège', 'Liege', 'Luik'],
  Leuven:      ['Leuven', 'Louvain'],
  Ostend:      ['Ostend', 'Oostende', 'Ostende'],
  Mechelen:    ['Mechelen', 'Malines'],
  Kortrijk:    ['Kortrijk', 'Courtrai'],
  Namur:       ['Namur', 'Namen'],
  Luxembourg:  ['Luxembourg', 'Luxemburg'],
  Cologne:     ['Cologne', 'Köln', 'Koln', 'Keulen'],
  Munich:      ['Munich', 'München', 'Munchen'],
  Vienna:      ['Vienna', 'Wien', 'Wenen'],
  'The Hague': ['The Hague', 'Den Haag'],
  Geneva:      ['Geneva', 'Genève', 'Geneve', 'Genf'],
  'Zürich':    ['Zürich', 'Zurich'],
  Basel:       ['Basel', 'Bâle'],
  Bern:        ['Bern', 'Berne'],
}

const LOOKUP: [string, string][] = Object.entries(CITY_ALIASES)
  .flatMap(([canonical, list]) => list.map(a => [a.toLowerCase(), canonical] as [string, string]))
  // longest alias first, so "Brussels …" is not claimed by a shorter prefix
  .sort((a, b) => b[0].length - a[0].length)

/** The English name a stored city value belongs to; unknown places are returned as typed. */
export function canonicalCity(raw: string | null | undefined): string {
  const v = (raw || '').trim()
  if (!v) return ''
  const low = v.toLowerCase()
  for (const [alias, canonical] of LOOKUP) {
    if (low === alias || low.startsWith(alias + ' ') || low.startsWith(alias + '-') || low.startsWith(alias + ',')) return canonical
  }
  return v
}

/** Every spelling to search for when the visitor picks `name` (which may itself be an alias). */
export function cityAliases(name: string): string[] {
  const canonical = canonicalCity(name)
  return CITY_ALIASES[canonical] || [name.trim()]
}

/**
 * PostgREST `or` filter matching a city in any spelling: the English name
 * anywhere in the value, other spellings as a prefix ("Gent%" must not match
 * "Argenteuil").
 */
export function cityOrFilter(name: string): string {
  const [canonical, ...rest] = cityAliases(name).map(a => a.replace(/[,()]/g, ' '))
  return [`city.ilike.%${canonical}%`, ...rest.map(a => `city.ilike.${a}%`)].join(',')
}

/** Does a stored city value belong to the city the visitor picked? */
export function sameCity(stored: string | null | undefined, picked: string): boolean {
  return canonicalCity(stored).toLowerCase() === canonicalCity(picked).toLowerCase()
}
