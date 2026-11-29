import { controlRoomAccess } from '../lib/controlRoomAccess'
import Gate from './Gate'
import ControlRoom from './ControlRoom'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Controlekamer',
  robots: { index: false, follow: false },
}

export default async function ControlekamerPage() {
  const access = await controlRoomAccess()
  return access ? <ControlRoom via={access.via} /> : <Gate />
}
