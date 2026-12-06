// Dorcel Club affiliate banner (aff=8103). One source for every placement:
// `wide` is the horizontal strip used in the shop, `tile` is the card beside the
// Enjoy with Joy banner on the homepage (photo background + Dorcel logo, both
// supplied by the owner, in /public/partners/dorcel).
const HREF = 'https://www.dorcelclub.com/en?aff=8103'

export default function DorcelBanner({ variant = 'wide' }: { variant?: 'wide' | 'tile' }) {
  const tile = variant === 'tile'
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        .dorcel-banner{transition:transform .25s ease,border-color .18s,box-shadow .18s}
        .dorcel-banner:hover{border-color:rgba(180,20,40,0.75)!important;box-shadow:0 12px 40px rgba(0,0,0,0.55)!important}
        .dorcel-banner.tile:hover{transform:translateY(-3px)}
        @media(max-width:560px){.dorcel-banner.wide{grid-template-columns:1fr!important;gap:1rem!important}}
        @media(max-width:900px){.dorcel-banner.tile{background:linear-gradient(100deg,rgba(14,4,7,0.9) 0%,rgba(14,4,7,0.72) 60%,rgba(14,4,7,0.35) 100%),url('/partners/dorcel/bg.jpg') 70% 30%/cover no-repeat #140608!important}}
      ` }} />
      <a
        href={HREF}
        target="_blank"
        rel="noopener noreferrer sponsored"
        className={`dorcel-banner ${variant}`}
        style={tile ? {
          position: 'relative', overflow: 'hidden',
          display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 14,
          minHeight: 220, height: '100%', boxSizing: 'border-box',
          background: "linear-gradient(100deg, rgba(14,4,7,0.92) 0%, rgba(14,4,7,0.62) 48%, rgba(14,4,7,0.12) 100%), url('/partners/dorcel/bg.jpg') 70% 30%/cover no-repeat #140608",
          border: '0.5px solid rgba(180,20,40,0.45)', borderRadius: 20,
          padding: 'clamp(1.25rem,3.5vw,2.25rem)', textDecoration: 'none',
          boxShadow: '0 14px 44px rgba(0,0,0,.45)',
        } : {
          display: 'grid', gridTemplateColumns: '1fr auto', alignItems: 'center', gap: '1.5rem',
          background: 'linear-gradient(120deg, rgba(20,8,8,0.95) 0%, rgba(80,10,20,0.7) 100%)',
          border: '0.5px solid rgba(180,20,40,0.4)', borderRadius: 16,
          padding: '1.4rem 1.8rem', marginBottom: '2rem', textDecoration: 'none',
          boxShadow: '0 8px 30px rgba(0,0,0,0.4)',
        }}
      >
        <div>
          <div style={{ fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', fontWeight: 700, color: '#e02030', marginBottom: tile ? 12 : 8 }}>
            ✦ Official Partner · Premium Content
          </div>
          {tile ? (
            <img src="/partners/dorcel/logo.png" alt="Dorcel Club" style={{ display: 'block', height: 'clamp(44px,4.6vw,60px)', width: 'auto', maxWidth: '100%', marginBottom: 12, filter: 'drop-shadow(0 2px 10px rgba(0,0,0,0.6))' }} />
          ) : (
            <div style={{ fontFamily: 'var(--serif)', fontSize: 'clamp(18px,3vw,26px)', fontWeight: 400, color: '#ece8e1', lineHeight: 1.15, marginBottom: 6 }}>
              Dorcel Club
            </div>
          )}
          <div style={{ fontSize: tile ? 14.5 : 13, color: tile ? 'rgba(240,235,228,0.86)' : 'rgba(236,232,225,0.5)', lineHeight: 1.6, maxWidth: 400, textShadow: tile ? '0 1px 8px rgba(0,0,0,0.6)' : undefined }}>
            Europe&apos;s most prestigious adult studio — exclusive HD films, series &amp; live shows.
          </div>
        </div>
        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap', alignSelf: tile ? 'flex-start' : undefined,
          fontSize: tile ? 14 : 13, fontWeight: 700, color: '#fff',
          background: 'linear-gradient(90deg, #c0001a, #8b000f)',
          borderRadius: tile ? 12 : 10, padding: tile ? '12px 22px' : '9px 18px', flexShrink: 0,
        }}>
          Visit Dorcel Club <i className="ti ti-arrow-right" />
        </span>
      </a>
    </>
  )
}
