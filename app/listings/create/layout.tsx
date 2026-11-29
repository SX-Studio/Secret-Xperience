import type { Metadata } from 'next'

// Account screen: its own title, and kept out of search results.
export const metadata: Metadata = {
  title: 'Create a Listing | SecretXperience',
  description: 'Publish your advertisement on SecretXperience.',
  robots: { index: false, follow: false },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
