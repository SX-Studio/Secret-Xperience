import type { Metadata } from 'next'
import SiteFooter from '../components/SiteFooter'

// Without this the page carried the homepage's title.
export const metadata: Metadata = {
  title: 'Gifts | SecretXperience',
  description: 'Send a gift to a creator or advertiser on SecretXperience.',
  openGraph: { title: 'Gifts | SecretXperience', description: 'Send a gift to a creator or advertiser on SecretXperience.' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}<SiteFooter /></>
}
