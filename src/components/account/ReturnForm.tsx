'use client'

import type { OrderReturns, ReturnReason } from '@onyx/sdk'

import { Icon } from '@/components/icons/Icon'
import { toPersianDigits } from '@onyx/core/persian'
import { useSite } from '@/providers/Site'
import { ApiError, apiFetch, RETURN_REASONS } from '@onyx/core/shared'
import { Button, Checkbox, Input, NumberInput, Select, Textarea } from '@kashi-ui/react'
import { useRouter } from 'next/navigation'
import React, { useState } from 'react'
import { toast } from 'sonner'

import { ResponsiveDialog } from './ResponsiveDialog'
import { KASHI_FIELD_RING } from './ui'

const headers = (accessToken: string): Record<string, string> =>
  accessToken ? { 'x-order-token': accessToken } : {}
const messageOf = (err: unknown) =>
  err instanceof ApiError ? err.message : 'خطایی رخ داد؛ دوباره تلاش کنید.'

/** دکمه و فرم «درخواست مرجوعی» (POST /api/returns/submit) */
export const ReturnForm = ({
  accessToken,
  lines,
  orderId,
  refundVia,
}: {
  accessToken: string
  lines: OrderReturns['lines']
  orderId: number
  /** درگاهی که خودش پول را برمی‌گرداند؛ آن‌وقت شمارهٔ کارت پرسیده نمی‌شود */
  refundVia: null | string
}) => {
  const router = useRouter()
  const { sms } = useSite()
  const [open, setOpen] = useState(false)
  // تنها کالای سفارش از اول انتخاب است
  const [chosen, setChosen] = useState<Record<string, number>>(
    lines.length === 1 ? { [lines[0]!.line]: 1 } : {},
  )
  const [reason, setReason] = useState<'' | ReturnReason>('')
  const [note, setNote] = useState('')
  const [refundAccount, setRefundAccount] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string>()

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (busy) return
    const items = lines
      .filter((l) => chosen[l.line])
      .map((l) => ({ line: l.line, quantity: chosen[l.line]! }))
    if (!items.length) return setError('کالایی را که می‌خواهید برگردانید انتخاب کنید.')
    if (!reason) return setError('دلیل مرجوعی را انتخاب کنید.')
    if (!refundVia && !refundAccount.trim()) return setError('شمارهٔ کارت یا شبا را وارد کنید.')
    setBusy(true)
    setError(undefined)
    try {
      await apiFetch('/api/returns/submit', {
        body: { items, note, order: orderId, reason, refundAccount },
        headers: headers(accessToken),
      })
      setOpen(false)
      toast.success(
        sms
          ? 'درخواست مرجوعی ثبت شد. نتیجه را پیامک می‌کنیم.'
          : 'درخواست مرجوعی ثبت شد. نتیجه در همین صفحه دیده می‌شود.',
      )
      router.refresh()
    } catch (err) {
      setError(messageOf(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <Button
        iconStart={<Icon name="return-guarantee" size={20} />}
        onClick={() => setOpen(true)}
        size="lg"
        type="button"
        variant="secondary"
      >
        درخواست مرجوعی
      </Button>
      <ResponsiveDialog
        description={
          sms
            ? 'بعد از تأیید، روش فرستادن کالا را پیامک می‌کنیم.'
            : 'بعد از تأیید، روش فرستادن کالا در همین صفحه نوشته می‌شود.'
        }
        onOpenChange={setOpen}
        open={open}
        title="درخواست مرجوعی"
      >
        <form className={`flex flex-col gap-5 pb-safe ${KASHI_FIELD_RING}`} onSubmit={submit}>
          <fieldset className="flex flex-col gap-3">
            <legend className="mb-2 text-sm font-bold">کدام کالا؟</legend>
            {lines.map(({ line, max, title }) => (
              <div className="flex min-h-11 items-center justify-between gap-3" key={line}>
                <Checkbox
                  checked={Boolean(chosen[line])}
                  label={title}
                  onChange={(e) => {
                    setChosen((c) => ({ ...c, [line]: e.target.checked ? 1 : 0 }))
                    setError(undefined)
                  }}
                />
                {max > 1 && Boolean(chosen[line]) && (
                  <NumberInput
                    className="w-32 shrink-0"
                    labels={{ decrement: 'کم کردن تعداد', increment: 'زیاد کردن تعداد' }}
                    max={max}
                    min={1}
                    onChange={(value) => setChosen((c) => ({ ...c, [line]: value ?? 1 }))}
                    value={chosen[line]}
                  />
                )}
              </div>
            ))}
          </fieldset>
          <Select
            label="دلیل"
            onChange={(e) => {
              setReason(e.target.value as ReturnReason)
              setError(undefined)
            }}
            options={RETURN_REASONS.map((r) => ({ ...r }))}
            placeholder="انتخاب کنید"
            size="lg"
            value={reason}
          />
          <Textarea
            autoResize
            label="توضیح"
            maxLength={1000}
            onChange={(e) => setNote(e.target.value)}
            optional
            rows={2}
            value={note}
          />
          {refundVia ? (
            <p className="text-sm leading-7 text-muted-foreground">
              پول از راه {refundVia} برمی‌گردد و قسط‌های باقی‌مانده کم یا لغو می‌شود.
            </p>
          ) : (
            <Input
              dir="ltr"
              hint="پول به همین کارت یا حساب برمی‌گردد؛ به نام خودتان باشد."
              inputMode="text"
              label="شمارهٔ کارت یا شبا"
              onChange={(e) => {
                setRefundAccount(e.target.value)
                setError(undefined)
              }}
              size="lg"
              value={refundAccount}
            />
          )}
          {error && (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          )}
          <Button block loading={busy} size="lg" type="submit" variant="primary">
            ثبت درخواست
          </Button>
        </form>
      </ResponsiveDialog>
    </>
  )
}

/** انصراف از مرجوعی، تا وقتی فروشگاه بررسی نکرده است */
export const CancelReturn = ({ accessToken, id }: { accessToken: string; id: number | string }) => {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const cancel = async () => {
    setBusy(true)
    try {
      await apiFetch(`/api/returns/${id}/cancel`, { body: {}, headers: headers(accessToken) })
      toast.success(`درخواست ${toPersianDigits(`#${id}`)} لغو شد.`)
      router.refresh()
    } catch (err) {
      toast.error(messageOf(err))
    } finally {
      setBusy(false)
    }
  }
  return (
    <Button loading={busy} onClick={() => void cancel()} size="sm" type="button" variant="tertiary">
      لغو درخواست
    </Button>
  )
}
