import type { Metadata } from 'next'

// Account screen: its own title, and kept out of search results.
export const metadata: Metadata = {
  title: 'Verify Your Identity | SecretXperience',
  description: 'Confirm your identity to publish on SecretXperience.',
  robots: { index: false, follow: false },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
