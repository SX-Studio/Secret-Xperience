import type { Metadata } from 'next'
import SiteFooter from '../components/SiteFooter'

// Without this the page carried the homepage's title.
export const metadata: Metadata = {
  title: 'Our Story | SecretXperience',
  description: 'Who is behind SecretXperience and what the platform stands for: discretion, verification and respect.',
  openGraph: { title: 'Our Story | SecretXperience', description: 'Who is behind SecretXperience and what the platform stands for: discretion, verification and respect.' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}<SiteFooter /></>
}
