import Link from 'next/link'

export default function NewsNav({ article = false }: { article?: boolean }) {
  return (
    <nav className="sx-subnav" style={{ position: 'sticky', top: 0, zIndex: 100, height: 54, padding: '0 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(8,6,8,0.97)', borderBottom: '0.5px solid rgba(197,160,90,0.08)', backdropFilter: 'blur(18px)' }}>
      <Link href="/" style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 20, color: '#c5a05a', fontStyle: 'italic' }}>
        Secret<em style={{ fontStyle: 'normal' }}>Xperience</em>
      </Link>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        {article && <Link href="/news" style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>All news</Link>}
        <Link href="/regulations" className="sx-hide-sm" style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>Regulation & Rights</Link>
        <Link href="/" className="sx-hide-sm" style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>← Home</Link>
      </div>
    </nav>
  )
}
