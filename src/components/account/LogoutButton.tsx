'use client'

import { useAuth } from '@/providers/Auth'
import { useRouter } from 'next/navigation'
import React, { useState } from 'react'
import { toast } from 'sonner'

/** دکمهٔ خروج: نشست را می‌بندد و به صفحهٔ اصلی می‌رود. فرزندانش ظاهر دکمه را تعیین می‌کنند. */
export const LogoutButton = ({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) => {
  const { logout } = useAuth()
  const router = useRouter()
  const [busy, setBusy] = useState(false)

  return (
    <button
      className={className}
      disabled={busy}
      onClick={async () => {
        setBusy(true)
        try {
          await logout()
          toast.success('از حساب کاربری خارج شدید.')
          router.replace('/')
          router.refresh()
        } catch {
          toast.error('خروج انجام نشد. دوباره تلاش کنید.')
          setBusy(false)
        }
      }}
      type="button"
    >
      {children}
    </button>
  )
}
