import SiteFooter from '../components/SiteFooter'

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}<SiteFooter /></>
}
