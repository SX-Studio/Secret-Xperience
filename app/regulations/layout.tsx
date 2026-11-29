import type { Metadata } from 'next'
import SiteFooter from '../components/SiteFooter'

// Without this the page carried the homepage's title.
export const metadata: Metadata = {
  title: 'Regulation & Rights Across Europe | SecretXperience',
  description: 'The legal position of adult work per European country, and where to find help.',
  openGraph: { title: 'Regulation & Rights Across Europe | SecretXperience', description: 'The legal position of adult work per European country, and where to find help.' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}<SiteFooter /></>
}
