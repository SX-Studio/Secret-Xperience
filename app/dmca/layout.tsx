import type { Metadata } from 'next'
import SiteFooter from '../components/SiteFooter'

// Without this the page carried the homepage's title.
export const metadata: Metadata = {
  title: 'DMCA Policy | SecretXperience',
  description: 'How to report copyright infringement on SecretXperience and how takedown requests are handled.',
  openGraph: { title: 'DMCA Policy | SecretXperience', description: 'How to report copyright infringement on SecretXperience and how takedown requests are handled.' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}<SiteFooter /></>
}
