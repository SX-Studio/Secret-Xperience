import { createClient } from '@supabase/supabase-js'
import { MetadataRoute } from 'next'
import { headers } from 'next/headers'
import { SHOP_ORIGIN, isShopHost } from './lib/domains'

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)
const BASE = 'https://www.secretxperience.eu'

const CITIES = ['brussels', 'antwerp', 'ghent', 'grimbergen', 'leuven', 'mechelen', 'hasselt', 'namur', 'charleroi', 'kortrijk', 'ostend', 'amsterdam', 'rotterdam', 'berlin', 'hamburg', 'paris', 'lyon', 'luxembourg', 'liege', 'bruges', 'cologne', 'zurich', 'geneva', 'basel', 'bern', 'lausanne']
const COUNTRIES = ['belgium', 'netherlands', 'germany', 'france', 'luxembourg', 'switzerland']
const CITY_CATEGORIES = ['escorts', 'private-reception', 'nightlife', 'hotels', 'rentals']
const COUNTRY_CATEGORIES = ['escorts', 'private-reception']

/**
 * The storefront gets its own sitemap listing only shop URLs on the .store
 * origin — those are the canonical URLs for shop content, so they are the ones
 * Google should be given.
 */
async function shopSitemap(): Promise<MetadataRoute.Sitemap> {
  const routes: MetadataRoute.Sitemap = [
    { url: `${SHOP_ORIGIN}/`, lastModified: new Date(), changeFrequency: 'daily' as const, priority: 1 },
    ...['shipping', 'returns', 'terms', 'privacy'].map(doc => ({
      url: `${SHOP_ORIGIN}/${doc}`, lastModified: new Date(), changeFrequency: 'yearly' as const, priority: 0.4,
    })),
  ]
  try {
    const { data: products } = await supabase.from('products').select('id, created_at').eq('active', true)
    routes.push(...(products || []).map(p => ({
      url: `${SHOP_ORIGIN}/p/${p.id}`,
      lastModified: new Date(p.created_at),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })))
    const { data: brands } = await supabase.from('brands').select('slug, updated_at').eq('active', true)
    routes.push(...(brands || []).map(b => ({
      url: `${SHOP_ORIGIN}/b/${b.slug}`,
      lastModified: new Date(b.updated_at),
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    })))
  } catch {
    // Best-effort — the storefront still gets a valid sitemap without products.
  }
  return routes
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (isShopHost(headers().get('host'))) return shopSitemap()

  // Static + city routes never depend on the DB — always emitted even if Supabase fails.
  const staticRoutes = ['/', '/events', '/news', '/advertise', '/search', '/discover', '/live', '/nightlife', '/venues', '/venues/saunaclub-le-grand', '/venues/saunaclub-yinyang', '/swingers', '/fetish', '/jobs', '/pride', '/gifts', '/terms', '/privacy', '/login', '/partners', '/creator-platforms', '/regulations', '/medical', '/refer', '/creators', '/model-of-the-month', '/how-it-works', '/why-secretxperience'].map(path => ({ url: BASE + path, lastModified: new Date(), changeFrequency: path === '/' ? 'daily' as const : 'weekly' as const, priority: path === '/' ? 1 : path === '/why-secretxperience' ? 0.95 : ['/search', '/discover', '/nightlife', '/events', '/advertise', '/regulations', '/medical', '/swingers', '/fetish', '/jobs', '/pride'].includes(path) ? 0.8 : 0.7 }))
  // 'shop' is deliberately absent: shop content is canonical on secretxperience.store
  // and is listed in that domain's own sitemap.
  const categoryRoutes = ['escorts', 'private-reception', 'companionship', 'massage', 'domination', 'experiences', 'nightlife', 'creators', 'rentals', 'hotels', 'events'].map(cat => ({ url: `${BASE}/${cat}`, lastModified: new Date(), changeFrequency: 'daily' as const, priority: 0.9 }))
  const cityRoutes = CITY_CATEGORIES.flatMap(cat => CITIES.map(city => ({ url: `${BASE}/${cat}/${city}`, lastModified: new Date(), changeFrequency: 'weekly' as const, priority: 0.85 })))
  const countryRoutes = COUNTRY_CATEGORIES.flatMap(cat => COUNTRIES.map(country => ({ url: `${BASE}/${cat}/${country}`, lastModified: new Date(), changeFrequency: 'daily' as const, priority: 0.9 })))

  // DB-backed routes are best-effort — a Supabase error must never 500 the whole sitemap.
  let listingRoutes: MetadataRoute.Sitemap = []
  let profileRoutes: MetadataRoute.Sitemap = []
  let eventRoutes: MetadataRoute.Sitemap = []
  let newsRoutes: MetadataRoute.Sitemap = []
  try {
    const [{ data: listings }, { data: profiles }, { data: events }, { data: news }] = await Promise.all([
      supabase.from('listings').select('id, created_at').eq('active', true),
      supabase.from('profiles').select('id, created_at').neq('role', 'user'),
      supabase.from('events').select('slug, created_at').eq('active', true),
      supabase.from('news_articles').select('slug, updated_at').eq('status', 'published'),
    ])
    listingRoutes = (listings || []).map(l => ({ url: `${BASE}/listings/${l.id}`, lastModified: new Date(l.created_at), changeFrequency: 'weekly' as const, priority: 0.8 }))
    profileRoutes = (profiles || []).map(p => ({ url: `${BASE}/profile/${p.id}`, lastModified: new Date(p.created_at), changeFrequency: 'weekly' as const, priority: 0.7 }))
    eventRoutes = (events || []).map(e => ({ url: `${BASE}/events/${e.slug}`, lastModified: new Date(e.created_at), changeFrequency: 'weekly' as const, priority: 0.75 }))
    newsRoutes = (news || []).map(n => ({ url: `${BASE}/news/${n.slug}`, lastModified: new Date(n.updated_at), changeFrequency: 'monthly' as const, priority: 0.6 }))
  } catch {
    // Swallow — static/category/city routes still ship so Google always gets a valid sitemap.
  }

  return [...staticRoutes, ...categoryRoutes, ...cityRoutes, ...countryRoutes, ...listingRoutes, ...profileRoutes, ...eventRoutes, ...newsRoutes]
}
