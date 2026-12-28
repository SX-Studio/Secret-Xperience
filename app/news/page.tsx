import Link from 'next/link'
import NewsNav from './NewsNav'
import NewsImage from './NewsImage'
import { NEWS_COLUMNS, NEWS_CSS, newsClient, newsDate, newsExcerpt, type NewsArticle } from '../lib/news'

export const dynamic = 'force-dynamic'

export default async function NewsPage({ searchParams }: { searchParams: { cat?: string } }) {
  const { data } = await newsClient().from('news_articles').select(NEWS_COLUMNS)
    .eq('status', 'published').order('published_at', { ascending: false }).limit(200)
  const all = (data ?? []) as NewsArticle[]
  const cats = Array.from(new Set(all.map(a => a.category))).sort()
  const cat = cats.find(c => c === searchParams?.cat)
  const shown = cat ? all.filter(a => a.category === cat) : all

  return (
    <div className="nws" style={{ background: '#080608', minHeight: '100vh', color: '#ece8e1', fontFamily: "'Poppins', sans-serif" }}>
      <style dangerouslySetInnerHTML={{ __html: NEWS_CSS }} />
      <NewsNav />
      <main style={{ maxWidth: 1180, margin: '0 auto', padding: '3rem 1.5rem 6rem' }}>
        <p className="nws-eyebrow" style={{ margin: '0 0 12px' }}>✦ Adult lifestyle news</p>
        <h1 style={{ margin: '0 0 12px', font: "600 clamp(38px,6vw,60px)/1.05 'Cormorant Garamond',serif" }}>News</h1>
        <p style={{ margin: '0 0 2rem', maxWidth: 640, fontSize: 15, lineHeight: 1.8, color: 'rgba(236,232,225,0.6)' }}>
          Legislation, sexual health, companies, awards and new products in the European adult industry. Every article is checked by our editor and links to its original source.
        </p>

        {cats.length > 1 && (
          <div className="nws-chips">
            <Link href="/news" className={`nws-chip${cat ? '' : ' nws-chip-on'}`}>All · {all.length}</Link>
            {cats.map(c => (
              <Link key={c} href={`/news?cat=${encodeURIComponent(c)}`} className={`nws-chip${cat === c ? ' nws-chip-on' : ''}`}>
                {c} · {all.filter(a => a.category === c).length}
              </Link>
            ))}
          </div>
        )}

        {shown.length === 0 ? (
          <p style={{ padding: '3rem 0', color: 'rgba(236,232,225,0.45)', fontSize: 15 }}>No articles published yet. Check back soon.</p>
        ) : (
          <div className="nws-grid">
            {shown.map(a => (
              <Link key={a.id} href={`/news/${a.slug}`} className="nws-card">
                <NewsImage src={a.image_url} kind={a.image_kind} source={a.source_name} />
                <span className="nws-eyebrow">{a.category}{a.region ? ` · ${a.region}` : ''}</span>
                <h2>{a.title}</h2>
                <p>{newsExcerpt(a.body)}</p>
                <span className="nws-meta">{newsDate(a.published_at)}{a.source_name ? ` · Source: ${a.source_name}` : ''}</span>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
