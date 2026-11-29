/**
 * One implementation of the listing filters for every page that has them
 * (escorts, private reception). The pages load the whole set once and filter
 * here, so a filter always searches every ad — not only the newest page of
 * them — and the options offered are the ones that exist in the data.
 */
import {
  ETHNICITIES, HAIR_COLOURS, BUILDS, ORIENTATIONS,
  listingMatchesEthnicity, listingMatchesHair, tagMatchesBuild, tagMatchesOrientation, tagMatchesType,
} from './attributes'
import { canonicalCity } from './cities'

export type FilterableListing = {
  category: string
  subcategory: string | null
  city: string | null
  price_from: number | null
  meet_type: string | null
  verified: boolean
  tags: string[] | null
  created_at: string
  rating?: number | null
}

export type ListingFilters = {
  type: string            // 'all' or a profile-type key
  orientation: string     // 'all' or an orientation value
  meetType: string        // 'all' | 'incall' | 'outcall' | 'both'
  city: string            // 'All Cities' or a canonical city name
  priceMin: number
  priceMax: number        // PRICE_CAP means "no upper limit"
  verifiedOnly: boolean
  ethnicity: string       // 'Any' or canonical
  hair: string            // 'Any' or canonical
  build: string           // 'Any' or canonical
  services: string[]
  category?: string       // 'all' or a category (private reception only)
}

export const PRICE_CAP = 1000
export const ALL_CITIES = 'All Cities'

export function matchesProfileType(l: FilterableListing, type: string): boolean {
  if (type === 'all') return true
  const rawTags = l.tags ?? []
  if (rawTags.some(t => tagMatchesType(t, type))) return true
  // Listings without an explicit type tag fall back on category / subcategory.
  const sub = (l.subcategory ?? '').toLowerCase()
  if (type === 'women') {
    return !rawTags.some(t => tagMatchesType(t, 'men') || t.toLowerCase().includes('trans') || tagMatchesType(t, 'couples') || tagMatchesType(t, 'non-binary'))
  }
  if (type === 'men') return sub.includes('gigolo') || sub.includes('male')
  if (type === 'couples') return sub.includes('couple') || sub.includes('duo')
  if (type === 'trans-woman' || type === 'trans-man') return sub.includes('trans')
  if (type === 'non-binary') return sub.includes('non-binary') || sub.includes('nonbinary')
  if (type === 'fetish') return l.category === 'domination' || sub.includes('fetish')
  return false
}

/** An advertiser who offers both is a match for "incall" and for "outcall". */
export function matchesMeetType(l: FilterableListing, meet: string): boolean {
  if (meet === 'all') return true
  if (meet === 'both') return l.meet_type === 'both'
  return l.meet_type === meet || l.meet_type === 'both'
}

function hasService(l: FilterableListing, service: string): boolean {
  const s = service.toLowerCase()
  return (l.tags ?? []).some(t => t.toLowerCase().trim() === s)
}

export function filterListings<T extends FilterableListing>(rows: T[], f: ListingFilters): T[] {
  return rows.filter(l => {
    if (f.category && f.category !== 'all' && l.category !== f.category) return false
    if (!matchesProfileType(l, f.type)) return false
    if (f.orientation !== 'all' && !(l.tags ?? []).some(t => tagMatchesOrientation(t, f.orientation))) return false
    if (!matchesMeetType(l, f.meetType)) return false
    if (f.city !== ALL_CITIES && canonicalCity(l.city) !== f.city) return false
    if (f.verifiedOnly && !l.verified) return false
    // A price filter can only be answered by ads that state a price.
    if (f.priceMin > 0 && !(l.price_from != null && l.price_from >= f.priceMin)) return false
    if (f.priceMax < PRICE_CAP && !(l.price_from != null && l.price_from <= f.priceMax)) return false
    if (f.ethnicity !== 'Any' && !listingMatchesEthnicity(l.tags, f.ethnicity)) return false
    if (f.hair !== 'Any' && !listingMatchesHair(l.tags, f.hair)) return false
    if (f.build !== 'Any' && !(l.tags ?? []).some(t => tagMatchesBuild(t, f.build))) return false
    if (f.services.length > 0 && !f.services.some(s => hasService(l, s))) return false
    return true
  })
}

export type SortKey = 'rating' | 'price_asc' | 'price_desc' | 'newest' | 'available' | 'city'

export function sortListings<T extends FilterableListing>(rows: T[], sortBy: SortKey, isAvailableNow: (tags: string[] | null) => boolean): T[] {
  const out = [...rows]
  const byNewest = (a: T, b: T) => b.created_at.localeCompare(a.created_at)
  const price = (l: T, missing: number) => (l.price_from == null ? missing : l.price_from)
  if (sortBy === 'price_asc') out.sort((a, b) => price(a, Infinity) - price(b, Infinity) || byNewest(a, b))
  else if (sortBy === 'price_desc') out.sort((a, b) => price(b, -Infinity) - price(a, -Infinity) || byNewest(a, b))
  else if (sortBy === 'rating') out.sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1) || byNewest(a, b))
  else if (sortBy === 'available') out.sort((a, b) => (isAvailableNow(b.tags) ? 1 : 0) - (isAvailableNow(a.tags) ? 1 : 0) || byNewest(a, b))
  else if (sortBy === 'city') out.sort((a, b) => canonicalCity(a.city).localeCompare(canonicalCity(b.city)) || byNewest(a, b))
  else out.sort(byNewest)
  return out
}

export type Facet = { value: string; count: number }

/**
 * What each filter would return right now. Every option is counted over the ads
 * that pass all the *other* active filters, so the number beside an option is
 * the number of results picking it gives. An option that is currently selected
 * stays listed even at zero, so the control never shows a blank.
 */
export function listingFacets(rows: FilterableListing[], f: ListingFilters, serviceOptions: string[]) {
  const without = (patch: Partial<ListingFilters>) => filterListings(rows, { ...f, ...patch })
  const count = (set: FilterableListing[], test: (l: FilterableListing) => boolean) => set.reduce((n, l) => n + (test(l) ? 1 : 0), 0)
  const keep = (list: Facet[], selected: string | string[]) =>
    list.filter(o => o.count > 0 || (Array.isArray(selected) ? selected.includes(o.value) : selected === o.value))

  const cityRows = without({ city: ALL_CITIES })
  const cityCount: Record<string, number> = {}
  for (const l of cityRows) {
    const c = canonicalCity(l.city)
    if (c) cityCount[c] = (cityCount[c] || 0) + 1
  }
  if (f.city !== ALL_CITIES && !(f.city in cityCount)) cityCount[f.city] = 0

  const ethRows = without({ ethnicity: 'Any' })
  const hairRows = without({ hair: 'Any' })
  const buildRows = without({ build: 'Any' })
  const oriRows = without({ orientation: 'all' })
  const svcRows = without({ services: [] })
  return {
    cities: Object.entries(cityCount).map(([value, n]) => ({ value, count: n })).sort((a, b) => b.count - a.count || a.value.localeCompare(b.value)),
    ethnicities: keep(ETHNICITIES.map(v => ({ value: v, count: count(ethRows, l => listingMatchesEthnicity(l.tags, v)) })), f.ethnicity),
    hair: keep(HAIR_COLOURS.map(v => ({ value: v, count: count(hairRows, l => listingMatchesHair(l.tags, v)) })), f.hair),
    builds: keep(BUILDS.map(v => ({ value: v, count: count(buildRows, l => (l.tags ?? []).some(t => tagMatchesBuild(t, v))) })), f.build),
    orientations: keep(ORIENTATIONS.map(o => ({ value: o.value, count: count(oriRows, l => (l.tags ?? []).some(t => tagMatchesOrientation(t, o.value))) })), f.orientation),
    services: keep(serviceOptions.map(v => ({ value: v, count: count(svcRows, l => hasService(l, v)) })), f.services),
  }
}
