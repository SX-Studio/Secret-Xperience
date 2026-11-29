import type { Metadata } from 'next'

// Without this the page carried the homepage's title.
export const metadata: Metadata = {
  title: 'Live Shows | SecretXperience',
  description: 'Performers broadcasting live on SecretXperience right now.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
