import type { Metadata } from 'next'
import SiteFooter from '../components/SiteFooter'

// Without this the page carried the homepage's title.
export const metadata: Metadata = {
  title: 'Press | SecretXperience',
  description: 'Press information and media contact for SecretXperience.',
  openGraph: { title: 'Press | SecretXperience', description: 'Press information and media contact for SecretXperience.' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}<SiteFooter /></>
}
