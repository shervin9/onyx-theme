'use client'

import { useAuth } from '@/providers/Auth'
import { Button } from '@kashi-ui/react'
import Link from 'next/link'
import React, { useEffect, useState } from 'react'

/** خروج خودکار با ورود به صفحه و پیام نتیجه */
export const LogoutPage: React.FC = () => {
  const { logout } = useAuth()
  const [state, setState] = useState<'already' | 'done' | 'failed' | 'pending'>('pending')

  useEffect(() => {
    logout().then(setState, () => setState('failed'))
  }, [logout])

  if (state === 'pending') {
    return <p className="py-6 text-sm text-muted-foreground">در حال خروج از حساب…</p>
  }

  if (state === 'failed') {
    return (
      <>
        <h1 className="text-xl font-black">خروج انجام نشد</h1>
        <p className="mt-2 text-sm leading-7 text-muted-foreground" role="alert">
          هنوز در حساب خود هستید. اتصال اینترنت را بررسی و دوباره تلاش کنید.
        </p>
        <Button block className="mt-6" onClick={() => window.location.reload()} size="lg" variant="primary">
          تلاش دوباره
        </Button>
      </>
    )
  }

  return (
    <>
      <h1 className="text-xl font-black">
        {state === 'done' ? 'از حساب کاربری خارج شدید' : 'شما قبلاً از حساب خارج شده‌اید'}
      </h1>
      <p className="mt-2 text-sm leading-7 text-muted-foreground">
        هر وقت خواستید با شمارهٔ موبایل دوباره وارد شوید.
      </p>
      <div className="mt-6 flex flex-col gap-2">
        <Button as={Link} block href="/shop" size="lg" variant="primary">
          ادامهٔ خرید
        </Button>
        <Button as={Link} block href="/login" size="lg" variant="secondary">
          ورود دوباره
        </Button>
      </div>
    </>
  )
}
