import type { Metadata } from 'next'
import SiteFooter from '../components/SiteFooter'

// Without this the page carried the homepage's title.
export const metadata: Metadata = {
  title: 'Privacy Policy | SecretXperience',
  description: 'How SecretXperience collects, uses and protects personal data.',
  openGraph: { title: 'Privacy Policy | SecretXperience', description: 'How SecretXperience collects, uses and protects personal data.' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}<SiteFooter /></>
}
