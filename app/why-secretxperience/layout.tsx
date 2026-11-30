import type { Metadata } from 'next'
import SiteFooter from '../components/SiteFooter'

// Without this the page carried the homepage's title.
export const metadata: Metadata = {
  title: 'Why SecretXperience | SecretXperience',
  description: 'What makes SecretXperience different for visitors and for advertisers.',
  openGraph: { title: 'Why SecretXperience | SecretXperience', description: 'What makes SecretXperience different for visitors and for advertisers.' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}<SiteFooter /></>
}
