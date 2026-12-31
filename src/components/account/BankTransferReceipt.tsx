'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Order } from '@/payload-types'
import { Alert, Button } from '@kashi-ui/react'
import { toast } from 'sonner'
import { BankTransferDetails } from '@/components/checkout/BankTransferDetails'
import {
  EMPTY_RECEIPT,
  ReceiptFields,
  receiptComplete,
  uploadReceipt,
  type ReceiptDraft,
} from '@/components/checkout/ReceiptFields'
import { Icon } from '@/components/icons/Icon'
import { Panel } from '@/components/account/ui'
import { useSite } from '@/providers/Site'

const deadline = new Intl.DateTimeFormat('fa-IR', {
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  month: 'long',
  timeZone: 'Asia/Tehran',
  weekday: 'long',
})

export const BankTransferReceipt = ({
  order,
  accessToken,
}: {
  order: Pick<Order, 'id' | 'amount' | 'status' | 'bankTransfer'>
  accessToken: string
}) => {
  const router = useRouter()
  const { sms } = useSite()
  const [receipt, setReceipt] = useState<ReceiptDraft>(EMPTY_RECEIPT)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const bank = order.bankTransfer
  if (!bank?.reviewStatus) return null
  const canUpload =
    order.status === 'awaiting_payment' &&
    ['awaiting_receipt', 'rejected'].includes(bank.reviewStatus)

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (busy) return
    if (!receiptComplete(receipt)) {
      setError('نام واریزکننده، کد پیگیری و تصویر رسید را کامل کنید.')
      return
    }
    setBusy(true)
    setError('')
    try {
      toast.success(await uploadReceipt(order.id, accessToken, receipt))
      setReceipt(EMPTY_RECEIPT)
      router.refresh()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  if (bank.reviewStatus === 'approved')
    return (
      <Alert icon={<Icon name="success" size={22} variant="bold" />} tinted tone="success">
        واریز شما تأیید شد. وضعیت ارسال سفارش را در جزئیات پایین ببینید.
      </Alert>
    )

  if (bank.reviewStatus === 'cancelled')
    return (
      <Alert tinted tone="error">
        این سفارش لغو شده است؛ مبلغی واریز نکنید. اگر قبلاً واریز کرده‌اید با پشتیبانی تماس بگیرید.
      </Alert>
    )

  if (bank.reviewStatus === 'pending')
    return (
      <Panel>
        <div className="flex flex-col items-center gap-3 py-2 text-center" role="status">
          <span className="shrink-0 text-muted-foreground">
            <Icon name="receipt" size={28} />
          </span>
          <p className="font-black">رسید شما دریافت شد</p>
          <p className="max-w-sm text-sm leading-7 text-muted-foreground">
            در انتظار تطبیق با حساب بانکی است. دوباره واریز نکنید؛ نتیجه در همین صفحه
            {sms && ' و با پیامک'} اطلاع داده می‌شود.
          </p>
          {bank.trackingCode && (
            <p className="text-xs text-muted-foreground">
              کد پیگیری ارسال‌شده: <span className="ltr-nums">{bank.trackingCode}</span>
            </p>
          )}
          <Button onClick={() => router.refresh()} size="sm" variant="tertiary">
            به‌روزرسانی وضعیت
          </Button>
        </div>
      </Panel>
    )

  return (
    <Panel title="پرداخت کارت‌به‌کارت / شبا">
      <div className="flex flex-col gap-5">
        {bank.reviewStatus === 'rejected' && (
          <Alert tinted title="رسید تأیید نشد" tone="error">
            {bank.reviewNote} · اطلاعات را اصلاح کنید و رسید جدید بفرستید. اگر قبلاً واریز کرده‌اید،
            دوباره پرداخت نکنید.
          </Alert>
        )}
        {bank.destination && (
          <BankTransferDetails account={bank.destination} amount={order.amount} />
        )}
        {canUpload && (
          <form className="flex flex-col gap-4 border-t pt-5" noValidate onSubmit={submit}>
            <div className="flex flex-col gap-1">
              <h3 className="font-black">ارسال رسید واریز</h3>
              {bank.reviewStatus === 'awaiting_receipt' && bank.receiptDeadline && (
                <p className="text-sm leading-7 text-muted-foreground">
                  مهلت: {deadline.format(new Date(bank.receiptDeadline))}. بعد از آن، سفارش بدون رسید لغو می‌شود.
                </p>
              )}
            </div>
            <ReceiptFields
              disabled={busy}
              onChange={(patch) => setReceipt((r) => ({ ...r, ...patch }))}
              value={receipt}
            />
            {error && (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            )}
            <Button
              block
              iconStart={<Icon name="receipt" size={20} />}
              loading={busy}
              size="lg"
              type="submit"
              variant="primary"
            >
              ارسال رسید برای بررسی
            </Button>
          </form>
        )}
      </div>
    </Panel>
  )
}
