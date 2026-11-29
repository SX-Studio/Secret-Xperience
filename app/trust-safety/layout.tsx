import type { Metadata } from 'next'
import SiteFooter from '../components/SiteFooter'

// Without this the page carried the homepage's title.
export const metadata: Metadata = {
  title: 'Trust & Safety | SecretXperience',
  description: 'How SecretXperience verifies advertisers, moderates content and keeps members safe.',
  openGraph: { title: 'Trust & Safety | SecretXperience', description: 'How SecretXperience verifies advertisers, moderates content and keeps members safe.' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}<SiteFooter /></>
}
