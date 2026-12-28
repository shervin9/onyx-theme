import type { ReactNode } from 'react'

import { AccountShell } from '@/components/account/AccountShell'
import { getOptionalUser } from '@/components/account/server'
import { userSummary } from '@/components/account/userInfo'

export default async function AccountLayout({ children }: { children: ReactNode }) {
  const { user } = await getOptionalUser()

  return <AccountShell summary={user ? userSummary(user) : null}>{children}</AccountShell>
}
