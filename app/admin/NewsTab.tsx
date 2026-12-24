'use client'
import { useCallback, useEffect, useState } from 'react'

/* Admin → News: drafts sent by the owner's news finder wait here. Publishing
 * puts an article on /news; nothing is public before that. */

type Article = {
  id: string; slug: string; title: string; body: string; category: string; region: string | null
  source_name: string | null; source_url: string; source_date: string | null
  image_url: string | null; image_kind: 'photo' | 'logo' | null
  status: 'draft' | 'published' | 'archived'; published_at: string | null; created_at: string; updated_at: string
}

const card: React.CSSProperties = { background: 'var(--bg1, #0a0a0a)', border: '0.5px solid var(--b, rgba(255,255,255,0.06))', borderRadius: 'var(--rl, 13px)', padding: '1.25rem' }
const h: React.CSSProperties = { font: '600 11px/1 var(--sans)', color: 'var(--t2, #8c8880)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: '12px' }
const btn = (kind: 'primary' | 'ghost' | 'danger' = 'ghost'): React.CSSProperties => ({
  height: '34px', padding: '0 14px', borderRadius: 'var(--r, 8px)', cursor: 'pointer', font: '600 12px/1 var(--sans)', letterSpacing: '0.04em', whiteSpace: 'nowrap',
  border: kind === 'primary' ? 'none' : `0.5px solid ${kind === 'danger' ? 'rgba(226,83,107,0.35)' : 'var(--b2, rgba(255,255,255,0.12))'}`,
  background: kind === 'primary' ? 'linear-gradient(135deg,var(--gold,#c5a05a),var(--goldd,#9a7a3a))' : 'transparent',
  color: kind === 'primary' ? '#0a0a0a' : kind === 'danger' ? '#e2536b' : 'var(--t2, #8c8880)',
})
const input: React.CSSProperties = { width: '100%', padding: '9px 11px', background: 'var(--bg3, #111)', border: '0.5px solid var(--b2, rgba(255,255,255,0.12))', borderRadius: 'var(--r, 8px)', color: 'var(--t, #ece8e1)', font: '400 13px/1.5 var(--sans)' }
const fmt = (d?: string | null) => d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : ''

const GROUPS: { status: Article['status']; title: string; icon: string; empty: string }[] = [
  { status: 'draft', title: 'Drafts waiting for you', icon: 'ti-inbox', empty: 'No drafts. Send checked articles from the news finder with “Publiceer naar website”.' },
  { status: 'published', title: 'Published on /news', icon: 'ti-world', empty: 'Nothing published yet.' },
  { status: 'archived', title: 'Archived', icon: 'ti-archive', empty: '' },
]

export default function NewsTab() {
  const [articles, setArticles] = useState<Article[] | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null)
  const [edit, setEdit] = useState<{ id: string; title: string; body: string; category: string; region: string; image_url: string; image_kind: string } | null>(null)

  const load = useCallback(async () => {
    try {
      const r = await fetch('/api/admin/news')
      const j = await r.json()
      if (r.ok) setArticles(j.articles); else setMsg({ kind: 'err', text: j.error || 'Could not load the articles' })
    } catch { setMsg({ kind: 'err', text: 'Could not load the articles' }) }
  }, [])
  useEffect(() => { load() }, [load])

  async function send(method: 'PATCH' | 'DELETE', payload: Record<string, unknown>, done: string) {
    setBusy(String(payload.id)); setMsg(null)
    try {
      const r = await fetch('/api/admin/news', { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      const j = await r.json().catch(() => ({}))
      setMsg(r.ok ? { kind: 'ok', text: done } : { kind: 'err', text: j.error || 'Update failed' })
      await load()
      return r.ok
    } catch { setMsg({ kind: 'err', text: 'Update failed' }); return false } finally { setBusy(null) }
  }

  if (!articles) return <div style={{ padding: '3rem', textAlign: 'center', color: msg ? '#e2536b' : 'var(--t3)' }}>{msg?.text || 'Loading…'}</div>

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ ...card, font: '300 12.5px/1.6 var(--sans)', color: 'var(--t2)' }}>
        Articles arrive here as drafts from the news finder. <strong style={{ color: 'var(--t)' }}>Publish</strong> puts one on{' '}
        <a href="/news" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--gold)' }}>/news</a>; take it down again with Unpublish.
        {msg && <div style={{ marginTop: 8, fontWeight: 500, color: msg.kind === 'ok' ? '#26d4a0' : '#e2536b' }}>{msg.text}</div>}
      </div>

      {GROUPS.map(g => {
        const rows = articles.filter(a => a.status === g.status)
        if (!rows.length && !g.empty) return null
        return (
          <div key={g.status}>
            <div style={h}><i className={`ti ${g.icon}`} style={{ marginRight: 6, color: 'var(--gold)' }} />{g.title} · {rows.length}</div>
            {rows.length === 0 && <div style={{ ...card, color: 'var(--t3)', textAlign: 'center', font: '400 13px/1.6 var(--sans)' }}>{g.empty}</div>}
            <div style={{ display: 'grid', gap: '12px' }}>
              {rows.map(a => edit?.id === a.id ? (
                <div key={a.id} style={{ ...card, display: 'grid', gap: 10 }}>
                  <input style={input} value={edit.title} maxLength={240} onChange={e => setEdit({ ...edit, title: e.target.value })} aria-label="Headline" />
                  <textarea style={{ ...input, minHeight: 220, resize: 'vertical' }} value={edit.body} maxLength={8000} onChange={e => setEdit({ ...edit, body: e.target.value })} aria-label="Text" />
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: 10 }}>
                    <input style={input} value={edit.category} maxLength={40} onChange={e => setEdit({ ...edit, category: e.target.value })} placeholder="Category" aria-label="Category" />
                    <input style={input} value={edit.region} maxLength={55} onChange={e => setEdit({ ...edit, region: e.target.value })} placeholder="Country / region" aria-label="Region" />
                  </div>
                  <input style={input} value={edit.image_url} maxLength={2000} onChange={e => setEdit({ ...edit, image_url: e.target.value, image_kind: 'photo' })} placeholder="Image address (https://…) — photo or logo of the source" aria-label="Image address" />
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button disabled={busy === a.id} style={btn('primary')} onClick={async () => { if (await send('PATCH', edit, 'Changes saved.')) setEdit(null) }}>Save changes</button>
                    <button style={btn()} onClick={() => setEdit(null)}>Cancel</button>
                  </div>
                </div>
              ) : (
                <div key={a.id} style={{ ...card, display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                  {a.image_url
                    /* eslint-disable-next-line @next/next/no-img-element */
                    ? <img src={a.image_url} alt="" referrerPolicy="no-referrer" loading="lazy" style={{ width: 120, height: 76, borderRadius: 8, flexShrink: 0, objectFit: a.image_kind === 'logo' ? 'contain' : 'cover', background: a.image_kind === 'logo' ? '#f4f1ec' : '#141014', padding: a.image_kind === 'logo' ? 10 : 0, boxSizing: 'border-box' }} />
                    : <div style={{ width: 120, height: 76, borderRadius: 8, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', border: '0.5px dashed rgba(226,83,107,0.45)', color: '#e2536b', font: '500 11px/1.3 var(--sans)' }}>No image</div>}
                  <div style={{ flex: '1 1 320px', minWidth: 0 }}>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 6 }}>
                      <span style={{ font: '600 16px/1.3 var(--serif)', color: 'var(--t)' }}>{a.title}</span>
                      <span style={{ font: '600 10px/1 var(--sans)', letterSpacing: '0.1em', textTransform: 'uppercase', padding: '3px 8px', borderRadius: 6, background: 'var(--gbg)', color: 'var(--gold)' }}>{a.category}</span>
                    </div>
                    <div style={{ font: '400 12px/1.6 var(--sans)', color: 'var(--t2)' }}>
                      {a.region || 'No region'} · {a.status === 'published' ? `published ${fmt(a.published_at)}` : `received ${fmt(a.created_at)}`}
                    </div>
                    <p style={{ margin: '6px 0 0', font: '300 12.5px/1.6 var(--sans)', color: 'var(--t2)', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{a.body}</p>
                    <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 8, font: '400 12px/1.4 var(--sans)' }}>
                      <a href={a.source_url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--t3)', textDecoration: 'none' }}><i className="ti ti-link" /> Source: {a.source_name || 'original'}{a.source_date ? ` · ${fmt(a.source_date)}` : ''}</a>
                      {a.status === 'published' && <a href={`/news/${a.slug}`} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--gold)', textDecoration: 'none' }}><i className="ti ti-external-link" /> View on the site</a>}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {a.status === 'draft' && <button disabled={busy === a.id} style={btn('primary')} onClick={() => send('PATCH', { id: a.id, action: 'publish' }, `“${a.title}” is now live on /news.`)}><i className="ti ti-check" /> Publish</button>}
                    {a.status === 'published' && <button disabled={busy === a.id} style={btn()} onClick={() => send('PATCH', { id: a.id, action: 'unpublish' }, 'Taken off /news; it is a draft again.')}>Unpublish</button>}
                    {a.status === 'archived' && <button disabled={busy === a.id} style={btn()} onClick={() => send('PATCH', { id: a.id, action: 'restore' }, 'Moved back to drafts.')}>Back to drafts</button>}
                    {a.status !== 'archived' && <button style={btn()} onClick={() => setEdit({ id: a.id, title: a.title, body: a.body, category: a.category, region: a.region || '', image_url: a.image_url || '', image_kind: a.image_kind || 'photo' })}>Edit</button>}
                    {a.status === 'draft' && <button disabled={busy === a.id} style={btn()} onClick={() => send('PATCH', { id: a.id, action: 'archive' }, 'Archived.')}>Archive</button>}
                    {a.status !== 'published' && <button disabled={busy === a.id} style={btn('danger')} onClick={() => { if (confirm(`Delete “${a.title}” for good?`)) send('DELETE', { id: a.id }, 'Deleted.') }}>Delete</button>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
