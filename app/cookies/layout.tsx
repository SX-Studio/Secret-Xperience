import type { Metadata } from 'next'
import SiteFooter from '../components/SiteFooter'

// Without this the page carried the homepage's title.
export const metadata: Metadata = {
  title: 'Cookie Policy | SecretXperience',
  description: 'Which cookies SecretXperience uses, what they are for and how to change your choice.',
  openGraph: { title: 'Cookie Policy | SecretXperience', description: 'Which cookies SecretXperience uses, what they are for and how to change your choice.' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}<SiteFooter /></>
}
