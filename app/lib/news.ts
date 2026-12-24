import { createClient } from '@supabase/supabase-js'

// Published articles are public (RLS: status = 'published'); drafts sent by the
// owner's news finder stay invisible to this client until published in Admin → News.
export const newsClient = () => createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)!,
  { auth: { autoRefreshToken: false, persistSession: false } }
)

export type NewsArticle = {
  id: string; slug: string; title: string; body: string; category: string; region: string | null
  source_name: string | null; source_url: string; source_date: string | null
  status: 'draft' | 'published' | 'archived'; published_at: string | null; created_at: string; updated_at: string
}

export const NEWS_COLUMNS = 'id, slug, title, body, category, region, source_name, source_url, source_date, status, published_at, created_at, updated_at'

export const newsDate = (d?: string | null) =>
  d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Brussels' }) : ''

export const newsExcerpt = (body: string, max = 190) => {
  const text = body.replace(/\s+/g, ' ').trim()
  return text.length <= max ? text : text.slice(0, max).replace(/\s+\S*$/, '') + '…'
}

export const NEWS_CSS = `
  .nws a{text-decoration:none}
  .nws-chips{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 2rem}
  .nws-chip{padding:8px 14px;border-radius:999px;border:0.5px solid rgba(255,255,255,0.12);color:rgba(236,232,225,0.6);font:500 12px var(--sans,'Poppins',sans-serif);transition:border-color .15s,color .15s}
  .nws-chip:hover{border-color:rgba(197,160,90,0.6);color:#ece8e1}
  .nws-chip-on{background:#c5a05a;border-color:#c5a05a;color:#0a0a0a;font-weight:600}
  .nws-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(320px,100%),1fr));gap:16px}
  .nws-card{display:flex;flex-direction:column;gap:10px;padding:1.4rem;border-radius:14px;background:#0f0c0f;border:0.5px solid rgba(255,255,255,0.08);transition:border-color .15s,transform .15s}
  .nws-card:hover{border-color:rgba(197,160,90,0.45);transform:translateY(-2px)}
  .nws-eyebrow{font:600 10px var(--sans,'Poppins',sans-serif);letter-spacing:.16em;text-transform:uppercase;color:rgba(197,160,90,0.8)}
  .nws-card h2{margin:0;font:600 23px/1.2 'Cormorant Garamond',serif;color:#ece8e1}
  .nws-card p{margin:0;font-size:13.5px;line-height:1.7;color:rgba(236,232,225,0.6)}
  .nws-meta{margin-top:auto;padding-top:6px;font-size:11.5px;color:rgba(236,232,225,0.38)}
  .nws-body p{font-size:16px;line-height:1.9;color:rgba(236,232,225,0.78);margin:0 0 1.3rem}
  .nws-source{display:flex;gap:12px;flex-wrap:wrap;align-items:center;justify-content:space-between;margin-top:2.5rem;padding:1.1rem 1.3rem;border-radius:12px;border:0.5px solid rgba(197,160,90,0.3);background:rgba(197,160,90,0.05);font-size:13px;color:rgba(236,232,225,0.6)}
  .nws-source a{color:#c5a05a;font-weight:600;overflow-wrap:anywhere}
  .nws-source a:hover{text-decoration:underline}
  .nws-back{display:inline-block;margin-top:2rem;font-size:13px;color:#c5a05a}
`
