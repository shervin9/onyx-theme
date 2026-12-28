'use client'
import { toLatinDigits, toPersianDigits } from '@onyx/core/persian'
import { Input } from '@kashi-ui/react'
import React, { useLayoutEffect, useRef } from 'react'

export const POSTAL_CODE_LENGTH = 10

const digitsOf = (text: string) => toLatinDigits(text).replace(/\D/g, '')

type Props = {
  error?: string
  onBlur?: () => void
  /** فقط رقم‌های لاتین، حداکثر ده رقم */
  onValueChange: (value: string) => void
  value: string
}

/**
 * کد پستی: ده رقم پشت سر هم، بدون خط تیره.
 * فقط تعداد رقم‌ها بررسی می‌شود؛ قاعده‌های سخت‌گیرانه‌تر جلوی خرید با کد واقعی را می‌گیرند.
 */
export const PostalCodeField: React.FC<Props> = ({ error, onBlur, onValueChange, value }) => {
  const ref = useRef<HTMLInputElement>(null)
  const caret = useRef<number | null>(null)

  // تبدیل رقم لاتین به فارسی مکان‌نما را به انتها می‌برد؛ سر جایش برمی‌گردد
  useLayoutEffect(() => {
    if (caret.current === null) return
    if (ref.current === document.activeElement) {
      ref.current?.setSelectionRange(caret.current, caret.current)
    }
    caret.current = null
  })

  return (
    <Input
      autoComplete="postal-code"
      dir="ltr"
      error={error}
      inputMode="numeric"
      label="کد پستی"
      onBlur={onBlur}
      onChange={(e) => {
        const { selectionStart, value: text } = e.target
        const next = digitsOf(text).slice(0, POSTAL_CODE_LENGTH)
        caret.current = Math.min(
          digitsOf(text.slice(0, selectionStart ?? text.length)).length,
          next.length,
        )
        onValueChange(next)
      }}
      placeholder="۱۰ رقم"
      ref={ref}
      required
      value={toPersianDigits(value)}
    />
  )
}
