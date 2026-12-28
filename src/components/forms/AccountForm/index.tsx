'use client'

import { userSummary } from '@/components/account/userInfo'
import { toPersianDigits } from '@onyx/core/persian'
import { useAuth } from '@/providers/Auth'
import { Button, Input } from '@kashi-ui/react'
import { useRouter } from 'next/navigation'
import React, { useState } from 'react'
import { toast } from 'sonner'

/** ویرایش اطلاعات حساب: نام قابل ویرایش است؛ موبایل (و ایمیل واقعی مدیران) فقط نمایش داده می‌شود. */
export const AccountForm: React.FC = () => {
  const { updateProfile, user } = useAuth()
  const router = useRouter()
  const [draft, setDraft] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string>()

  if (!user) return null
  const name = draft ?? user.name ?? ''
  const summary = userSummary(user)
  const dirty = name.trim() !== (user.name ?? '')

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(undefined)
    try {
      await updateProfile({ name: name.trim() })
      setDraft(null)
      toast.success('اطلاعات حساب ذخیره شد.')
      router.refresh()
    } catch {
      setError('ذخیره انجام نشد. دوباره تلاش کنید.')
    }
    setBusy(false)
  }

  return (
    <form className="mx-auto flex max-w-md flex-col gap-4 lg:mx-0" onSubmit={onSubmit}>
      <Input
        autoComplete="name"
        error={error}
        label="نام و نام خانوادگی"
        maxLength={60}
        onChange={(e) => {
          setDraft(e.target.value)
          setError(undefined)
        }}
        placeholder="مثلاً علی رضایی"
        size="lg"
        value={name}
      />
      {summary.mobile && (
        <Input
          dir="ltr"
          hint="شمارهٔ ورود شما قابل تغییر نیست."
          label="شمارهٔ موبایل"
          readOnly
          size="lg"
          value={toPersianDigits(summary.mobile)}
        />
      )}
      {summary.email && <Input dir="ltr" label="ایمیل" readOnly size="lg" value={summary.email} />}
      <Button disabled={!dirty} loading={busy} size="lg" type="submit" variant="primary">
        ذخیره تغییرات
      </Button>
    </form>
  )
}
