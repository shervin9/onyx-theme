'use client'

import type { MyCatalogs } from '@onyx/sdk'

import { KASHI_FIELD_RING, Panel } from '@/components/account/ui'
import { Icon } from '@/components/icons/Icon'
import { useAuth } from '@/providers/Auth'
import { Button, Input } from '@kashi-ui/react'
import { apiFetch } from '@onyx/core/shared'
import React, { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'

/** پیام بعد از ثبت کد؛ هنگام ثبت‌نام و در حساب کاربری یکی است */
export const membershipMessage = ({ status, title }: { status: 'approved' | 'pending'; title: string }) =>
  status === 'approved'
    ? `عضو «${title}» شدید. محصولات ویژه برایتان فعال شد.`
    : `درخواست عضویت در «${title}» ثبت شد و پس از تأیید فروشگاه فعال می‌شود.`

/** عضویت‌های مشتری و ثبت کد؛ در فروشگاهی که کد عضویت ندارد چیزی نشان نمی‌دهد */
export const MembershipCard = () => {
  const { joinCatalog } = useAuth()
  const [data, setData] = useState<MyCatalogs>()
  const [code, setCode] = useState('')
  const [error, setError] = useState<string>()
  const [busy, setBusy] = useState(false)

  const load = useCallback(
    () =>
      apiFetch<MyCatalogs>('/api/catalogs/mine')
        .then(setData)
        .catch(() => {}),
    [],
  )
  useEffect(() => {
    void load()
  }, [load])

  if (!data || (!data.codes && !data.catalogs.length)) return null

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!code.trim() || busy) return
    setBusy(true)
    setError(undefined)
    const res = await joinCatalog(code)
    setBusy(false)
    if (!res.ok) return setError(res.error)
    setCode('')
    toast.success(membershipMessage(res))
    void load()
  }

  return (
    <Panel title="عضویت ویژه">
      {data.catalogs.length > 0 && (
        <ul className="mb-4 flex flex-wrap gap-2">
          {data.catalogs.map((c) => (
            <li
              className="flex min-h-9 items-center gap-2 rounded-xl bg-brand-soft px-3 text-sm font-bold text-brand-text"
              key={String(c.id)}
            >
              <Icon name={c.status === 'approved' ? 'sparkles' : 'timer'} size={18} />
              {c.title}
              {c.status === 'pending' && <span className="font-normal">در انتظار تأیید</span>}
            </li>
          ))}
        </ul>
      )}
      {data.codes && (
        <form className={`flex max-w-md items-end gap-2 ${KASHI_FIELD_RING}`} onSubmit={submit}>
          <div className="min-w-0 flex-1">
            <Input
              autoComplete="off"
              dir="ltr"
              aria-describedby={error ? 'membership-error' : undefined}
              aria-invalid={Boolean(error)}
              label="کد عضویت"
              maxLength={40}
              onChange={(e) => {
                setCode(e.target.value)
                if (error) setError(undefined)
              }}
              size="lg"
              value={code}
            />
          </div>
          <Button disabled={!code.trim()} loading={busy} size="lg" type="submit" variant="primary">
            ثبت
          </Button>
        </form>
      )}
      {error && (
        <p className="mt-2 text-sm text-destructive" id="membership-error" role="alert">
          {error}
        </p>
      )}
    </Panel>
  )
}
