import type { Metadata } from 'next'

// Without this the page carried the homepage's title.
export const metadata: Metadata = {
  title: 'Choose a New Password | SecretXperience',
  description: 'Set a new password for your SecretXperience account.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
