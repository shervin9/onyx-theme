'use client'

import { useAuth } from '@/providers/Auth'
import { Button, Input } from '@kashi-ui/react'
import { useRouter } from 'next/navigation'
import React, { useCallback, useState } from 'react'

type Props = {
  /** مقصد پس از ورود موفق */
  redirectTo?: string
}

/** ورود با ایمیل و رمز عبور — مسیر فرعی برای مدیران؛ مشتری‌ها با موبایل و کد پیامکی وارد می‌شوند. */
export const LoginForm: React.FC<Props> = ({ redirectTo = '/account' }) => {
  const { login } = useAuth()
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string>()
  const [busy, setBusy] = useState(false)

  const onSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()
      if (!email.trim() || !password) {
        setError('ایمیل و گذرواژه را وارد کنید.')
        return
      }
      setBusy(true)
      setError(undefined)
      try {
        await login({ email: email.trim(), password })
        router.replace(redirectTo)
        router.refresh()
      } catch {
        setError('ایمیل یا گذرواژه صحیح نیست. لطفاً دوباره تلاش کنید.')
        setBusy(false)
      }
    },
    [email, login, password, redirectTo, router],
  )

  return (
    <form className="flex flex-col gap-4" onSubmit={onSubmit}>
      <Input
        autoComplete="username"
        dir="ltr"
        inputMode="email"
        label="ایمیل"
        onChange={(e) => {
          setEmail(e.target.value)
          setError(undefined)
        }}
        size="lg"
        type="email"
        value={email}
      />
      <Input
        autoComplete="current-password"
        dir="ltr"
        error={error}
        label="گذرواژه"
        labelEnd={
          // پنل در engine است، نه این اپ؛ Link آن را درون فرانت باز می‌کند
          // eslint-disable-next-line @next/next/no-html-link-for-pages
          <a className="text-xs font-bold text-brand-text" href="/admin/forgot">
            فراموشی گذرواژه
          </a>
        }
        onChange={(e) => {
          setPassword(e.target.value)
          setError(undefined)
        }}
        size="lg"
        type="password"
        value={password}
      />
      <Button block loading={busy} size="lg" type="submit" variant="primary">
        ورود
      </Button>
    </form>
  )
}
