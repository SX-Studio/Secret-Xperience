import type { Metadata } from 'next'

// Account screen: its own title, and kept out of search results.
export const metadata: Metadata = {
  title: 'Dashboard | SecretXperience',
  description: 'Your SecretXperience account: saved listings, bookings, messages and settings.',
  robots: { index: false, follow: false },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
