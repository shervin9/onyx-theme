'use client'

import { FileUpload, Input } from '@kashi-ui/react'
import React from 'react'

export const RECEIPT_MAX_BYTES = 5 * 1024 * 1024

export type ReceiptDraft = { file?: File; senderName: string; trackingCode: string }

export const EMPTY_RECEIPT: ReceiptDraft = { senderName: '', trackingCode: '' }

/** رسید کامل است اگر هر سه بخش پر شده باشد */
export const receiptComplete = (r: ReceiptDraft) =>
  Boolean(r.file && r.senderName.trim() && r.trackingCode.trim())

/** رسید نیمه‌کاره: کاربر چیزی وارد کرده ولی همه را نه */
export const receiptPartial = (r: ReceiptDraft) =>
  !receiptComplete(r) && Boolean(r.file || r.senderName.trim() || r.trackingCode.trim())

/** ارسال رسید یک سفارش واریزی؛ مهمان با accessToken سفارش احراز می‌شود */
export const uploadReceipt = async (
  orderId: number | string,
  accessToken: string | undefined,
  receipt: ReceiptDraft,
): Promise<string> => {
  if (!receipt.file) throw new Error('تصویر رسید را انتخاب کنید.')
  const body = new FormData()
  body.set('receipt', receipt.file)
  body.set('senderName', receipt.senderName.trim())
  body.set('trackingCode', receipt.trackingCode.trim())
  const response = await fetch(`/api/bank-transfer/orders/${orderId}/receipt`, {
    body,
    credentials: 'include',
    headers: accessToken ? { 'x-order-token': accessToken } : undefined,
    method: 'POST',
  })
  const result = (await response.json().catch(() => ({}))) as { error?: string; message?: string }
  if (!response.ok) throw new Error(result.error || 'ارسال رسید ناموفق بود.')
  return result.message ?? 'رسید دریافت شد.'
}

/** فیلدهای رسید واریز (نام واریزکننده، کد پیگیری، تصویر رسید) */
export const ReceiptFields = ({
  disabled,
  onChange,
  value,
}: {
  disabled?: boolean
  onChange: (patch: Partial<ReceiptDraft>) => void
  value: ReceiptDraft
}) => (
  <div className="flex flex-col gap-4">
    <div className="grid gap-4 sm:grid-cols-2">
      <Input
        autoComplete="name"
        disabled={disabled}
        label="نام واریزکننده"
        maxLength={100}
        onChange={(e) => onChange({ senderName: e.target.value })}
        placeholder="نام صاحب کارت مبدأ"
        value={value.senderName}
      />
      <Input
        className="ltr-nums"
        disabled={disabled}
        inputMode="numeric"
        label="کد پیگیری / شمارهٔ مرجع"
        maxLength={80}
        onChange={(e) => onChange({ trackingCode: e.target.value })}
        placeholder="از پیامک یا رسید بانک"
        value={value.trackingCode}
      />
    </div>
    <FileUpload
      accept="image/jpeg,image/png,image/webp"
      disabled={disabled}
      hint="عکس یا اسکرین‌شات رسید؛ JPG، PNG یا WebP تا ۵ مگابایت"
      labels={{ browse: 'انتخاب تصویر رسید', drop: 'تصویر رسید را اینجا رها کنید یا' }}
      maxFiles={1}
      maxSize={RECEIPT_MAX_BYTES}
      name="receipt"
      onFilesChange={(files) => {
        const file = files.find((f) => f.status !== 'error')?.file
        // FileUpload این callback را حین رندر خودش صدا می‌زند؛ به‌روزرسانی والد به بعد از رندر موکول می‌شود
        queueMicrotask(() => onChange({ file }))
      }}
    />
  </div>
)
