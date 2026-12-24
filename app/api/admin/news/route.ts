/**
 * Admin → News.
 *
 * GET                              → every article (drafts first), newest first
 * PATCH { id, action }             → publish | unpublish (back to draft) | archive | restore
 * PATCH { id, title, body, … }     → edit the text, category, region or image
 * DELETE { id }                    → delete an article for good
 *
 * Drafts arrive from the owner's news finder through submit_news_draft();
 * nothing is public until it is published here.
 */
import { NextResponse } from 'next/server'
import { requireAdmin } from '../../../lib/adminAuth'
import { NEWS_COLUMNS } from '../../../lib/news'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const unauth = (code: 401 | 403) => NextResponse.json({ error: code === 401 ? 'Unauthorized' : 'Forbidden' }, { status: code })
const bad = (error: string) => NextResponse.json({ error }, { status: 400 })

export async function GET() {
  const ctx = await requireAdmin()
  if ('error' in ctx) return unauth(ctx.error)
  const { data, error } = await ctx.admin.from('news_articles').select(NEWS_COLUMNS).order('created_at', { ascending: false }).limit(500)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ articles: data ?? [] })
}

export async function PATCH(request: Request) {
  const ctx = await requireAdmin()
  if ('error' in ctx) return unauth(ctx.error)
  const b = await request.json().catch(() => ({}))
  if (!b.id || typeof b.id !== 'string') return bad('id required')

  const now = new Date().toISOString()
  let upd: Record<string, unknown> = { updated_at: now }
  if (b.action) {
    if (b.action === 'publish') {
      // Keep the first publication date when an article is taken down and put back.
      const { data: cur } = await ctx.admin.from('news_articles').select('published_at').eq('id', b.id).maybeSingle()
      if (!cur) return NextResponse.json({ error: 'Article not found' }, { status: 404 })
      upd = { ...upd, status: 'published', published_at: cur.published_at ?? now }
    }
    else if (b.action === 'unpublish' || b.action === 'restore') upd.status = 'draft'
    else if (b.action === 'archive') upd.status = 'archived'
    else return bad('unknown action')
  } else {
    const text = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : undefined)
    const title = text(b.title, 240), body = text(b.body, 8000), category = text(b.category, 40), region = text(b.region, 55)
    if (title !== undefined) { if (!title) return bad('The headline cannot be empty'); upd.title = title }
    if (body !== undefined) { if (!body) return bad('The text cannot be empty'); upd.body = body }
    if (category !== undefined) { if (!category) return bad('The category cannot be empty'); upd.category = category }
    if (region !== undefined) upd.region = region || null
    const image = text(b.image_url, 2000)
    if (image !== undefined) {
      if (image && !/^https:\/\/[^\s]+$/i.test(image)) return bad('The image address must start with https://')
      upd.image_url = image || null
      // A hand-picked image is shown as a photo; the news finder sets 'logo' itself.
      upd.image_kind = image ? (b.image_kind === 'logo' ? 'logo' : 'photo') : null
    }
    if (Object.keys(upd).length === 1) return bad('nothing to change')
  }

  const { data, error } = await ctx.admin.from('news_articles').update(upd).eq('id', b.id).select('id').maybeSingle()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  if (!data) return NextResponse.json({ error: 'Article not found' }, { status: 404 })
  return NextResponse.json({ ok: true })
}

export async function DELETE(request: Request) {
  const ctx = await requireAdmin()
  if ('error' in ctx) return unauth(ctx.error)
  const { id } = await request.json().catch(() => ({}))
  if (!id || typeof id !== 'string') return bad('id required')
  const { error } = await ctx.admin.from('news_articles').delete().eq('id', id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}
