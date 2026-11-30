import type { Metadata } from 'next'
import SiteFooter from '../components/SiteFooter'

// Without this the page carried the homepage's title.
export const metadata: Metadata = {
  title: '18 U.S.C. § 2257 Compliance | SecretXperience',
  description: 'Record-keeping compliance statement for content published on SecretXperience.',
  openGraph: { title: '18 U.S.C. § 2257 Compliance | SecretXperience', description: 'Record-keeping compliance statement for content published on SecretXperience.' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}<SiteFooter /></>
}
