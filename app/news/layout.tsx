import type { Metadata } from 'next'
import SiteFooter from '../components/SiteFooter'

export const metadata: Metadata = {
  title: 'Adult Industry News — Law, Health & Business | SecretXperience',
  description: 'News for the European adult industry: legislation and regulation, sexual health, companies, awards and new products. Every article links to its original source.',
  alternates: { canonical: 'https://www.secretxperience.eu/news' },
  openGraph: { title: 'Adult Industry News | SecretXperience', description: 'Legislation, sexual health, companies, awards and products in the European adult industry.', url: 'https://www.secretxperience.eu/news' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}<SiteFooter /></>
}
