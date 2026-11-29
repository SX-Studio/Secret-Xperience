import { cookies } from 'next/headers'
import { createServerClient } from '@supabase/ssr'
import { createClient } from '@supabase/supabase-js'
import { verifyGrant, GRANT_COOKIE } from './controlekamer'

export type ControlRoomAccess = { via: 'grant' | 'admin' }

/**
 * Who may see the control room: a desktop holding the QR/bypass grant cookie, or a
 * browser signed in as an admin. The admin path uses getUser(), which Supabase verifies
 * server-side — getSession() only decodes the cookie and would trust a forged one, and
 * the role lookup below runs with the service role.
 */
export async function controlRoomAccess(): Promise<ControlRoomAccess | null> {
  const cookieStore = cookies()
  if (verifyGrant(cookieStore.get(GRANT_COOKIE)?.value)) return { via: 'grant' }

  try {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)!,
      { cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} } }
    )
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return null

    const admin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    )
    const { data: profile } = await admin.from('profiles').select('role').eq('id', user.id).maybeSingle()
    return profile?.role === 'admin' ? { via: 'admin' } : null
  } catch {
    return null
  }
}
