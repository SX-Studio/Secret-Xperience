import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import NewsNav from '../NewsNav'
import NewsImage from '../NewsImage'
import { NEWS_COLUMNS, NEWS_CSS, newsClient, newsDate, newsExcerpt, type NewsArticle } from '../../lib/news'

export const dynamic = 'force-dynamic'

async function getArticle(slug: string) {
  const { data } = await newsClient().from('news_articles').select(NEWS_COLUMNS)
    .eq('slug', slug).eq('status', 'published').maybeSingle()
  return data as NewsArticle | null
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const a = await getArticle(params.slug)
  if (!a) return { title: 'Article not found | SecretXperience', robots: { index: false } }
  const url = `https://www.secretxperience.eu/news/${a.slug}`
  const description = newsExcerpt(a.body, 160)
  return {
    title: `${a.title} | SecretXperience News`,
    description,
    alternates: { canonical: url },
    openGraph: { title: a.title, description, url, type: 'article', publishedTime: a.published_at ?? undefined, ...(a.image_url && a.image_kind === 'photo' ? { images: [a.image_url] } : {}) },
  }
}

export default async function NewsArticlePage({ params }: { params: { slug: string } }) {
  const a = await getArticle(params.slug)
  if (!a) notFound()

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: a.title,
    datePublished: a.published_at,
    dateModified: a.updated_at,
    articleSection: a.category,
    mainEntityOfPage: `https://www.secretxperience.eu/news/${a.slug}`,
    isBasedOn: a.source_url,
    ...(a.image_url && a.image_kind === 'photo' ? { image: a.image_url } : {}),
    publisher: { '@type': 'Organization', name: 'SecretXperience', url: 'https://www.secretxperience.eu' },
  }
  const paragraphs = a.body.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean)

  return (
    <div className="nws" style={{ background: '#080608', minHeight: '100vh', color: '#ece8e1', fontFamily: "'Poppins', sans-serif" }}>
      <style dangerouslySetInnerHTML={{ __html: NEWS_CSS }} />
      {/* The article text is the editor's; "<" is escaped so it can never close the script tag. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <NewsNav article />
      <main style={{ maxWidth: 760, margin: '0 auto', padding: '3rem 1.5rem 6rem' }}>
        <article>
          <p className="nws-eyebrow" style={{ margin: '0 0 14px' }}>{a.category}{a.region ? ` · ${a.region}` : ''}</p>
          <h1 style={{ margin: '0 0 14px', font: "600 clamp(32px,5.4vw,50px)/1.1 'Cormorant Garamond',serif" }}>{a.title}</h1>
          <p style={{ margin: '0 0 1.6rem', fontSize: 12.5, color: 'rgba(236,232,225,0.4)' }}>Published {newsDate(a.published_at)}</p>
          <NewsImage src={a.image_url} kind={a.image_kind} source={a.source_name} hero />
          <p className="nws-credit">{a.image_url ? `${a.image_kind === 'logo' ? 'Logo' : 'Image'}: ${a.source_name || 'the source'}` : ''}</p>
          <div className="nws-body">
            {paragraphs.map((p, i) => (
              <p key={i}>{p.split('\n').map((line, j) => <span key={j}>{j > 0 && <br />}{line}</span>)}</p>
            ))}
          </div>
          <div className="nws-source">
            <span>Source: {a.source_name || 'original publication'}{a.source_date ? ` · ${newsDate(a.source_date)}` : ''}</span>
            <a href={a.source_url} target="_blank" rel="noopener noreferrer nofollow">Read the original ↗</a>
          </div>
        </article>
        <Link href="/news" className="nws-back">← All news</Link>
      </main>
    </div>
  )
}
