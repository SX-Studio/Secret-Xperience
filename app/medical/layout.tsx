import type { Metadata } from 'next'
import SiteFooter from '../components/SiteFooter'

// Without this the page carried the homepage's title.
export const metadata: Metadata = {
  title: 'Healthcare & Support Resources | SecretXperience',
  description: 'Sexual health services, testing centres and support organisations across Europe.',
  openGraph: { title: 'Healthcare & Support Resources | SecretXperience', description: 'Sexual health services, testing centres and support organisations across Europe.' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}<SiteFooter /></>
}
