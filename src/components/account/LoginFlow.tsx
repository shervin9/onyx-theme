'use client'

import { Icon } from '@/components/icons/Icon'
import Link from 'next/link'
import { LoginForm } from '@/components/forms/LoginForm'
import { toPersianDigits } from '@onyx/core/persian'
import { useAuth } from '@/providers/Auth'
import type { MyCatalogs } from '@onyx/sdk'
import { Button, Input, MobileInput, OtpInput } from '@kashi-ui/react'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { apiFetch, OTP_CODE_LENGTH, OTP_TTL_SECONDS } from '@onyx/core/shared'
import { useSite } from '@/providers/Site'
import { membershipMessage } from './MembershipCard'
import { pad2 } from '@/utilities/useCountdown'

type Step = 'mobile' | 'code' | 'name' | 'email'

const formatClock = (seconds: number) => `${pad2(Math.floor(seconds / 60))}:${pad2(seconds % 60)}`

/** «۰۹۳۵ ۱۲۳ ۴۵۶۷» */
const prettyMobile = (mobile: string) =>
  toPersianDigits(`${mobile.slice(0, 4)} ${mobile.slice(4, 7)} ${mobile.slice(7)}`)

const Heading = ({ children, text }: { children: React.ReactNode; text: string }) => (
  <div className="mb-6 text-center">
    <h1 className="text-xl font-black leading-snug">{text}</h1>
    <p className="mt-2 text-sm leading-7 text-muted-foreground">{children}</p>
  </div>
)

/**
 * ورود با موبایل: شماره ← کد پنج‌رقمی ← (برای کاربر تازه) نام.
 * ورود با ایمیل و رمز عبور برای مدیران یک مسیر فرعی است.
 */
export const LoginFlow = ({ redirectTo }: { redirectTo: string }) => {
  const { joinCatalog, requestOtp, updateProfile, user, verifyOtp } = useAuth()
  const site = useSite()

  const [step, setStep] = useState<Step>(site.sms ? 'mobile' : 'email')
  const [mobile, setMobile] = useState('')
  const [mobileValid, setMobileValid] = useState(false)
  const [code, setCode] = useState('')
  const [error, setError] = useState<string>()
  const [busy, setBusy] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(0)
  const [name, setName] = useState('')
  const [hasCodes, setHasCodes] = useState(false)
  const [memberCode, setMemberCode] = useState('')
  const codeRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (secondsLeft <= 0) return
    const timer = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [secondsLeft])

  const finish = useCallback(() => {
    // بارگذاری کامل: افزونهٔ فروشگاه کاربر را فقط هنگام باز شدن صفحه می‌خواند (سبد، ثبت آدرس)
    window.location.replace(redirectTo)
  }, [redirectTo])

  const sendCode = useCallback(
    async (target: string, isResend = false) => {
      setBusy(true)
      setError(undefined)
      const res = await requestOtp(target)
      setBusy(false)
      if (!res.ok) {
        setError(res.error)
        // اگر کد تازه‌ای قبلاً فرستاده شده، همان مرحلهٔ کد را نشان بده
        if (res.resendIn && !isResend) {
          setStep('code')
          setSecondsLeft(Math.min(res.resendIn, OTP_TTL_SECONDS))
        } else if (res.resendIn) {
          setSecondsLeft(Math.min(res.resendIn, OTP_TTL_SECONDS))
        }
        return
      }
      setCode('')
      setStep('code')
      setSecondsLeft(OTP_TTL_SECONDS)
      if (isResend) toast.success('کد جدید ارسال شد.')
    },
    [requestOtp],
  )

  const submitMobile = (e: React.FormEvent) => {
    e.preventDefault()
    if (busy) return
    if (!mobileValid) return setError('شمارهٔ موبایل را کامل وارد کنید؛ مثل ۰۹۱۲۳۴۵۶۷۸۹.')
    void sendCode(mobile)
  }

  const submitCode = useCallback(
    async (value: string) => {
      if (value.length !== OTP_CODE_LENGTH || busy) return
      setBusy(true)
      setError(undefined)
      const res = await verifyOtp(mobile, value)
      setBusy(false)
      if (!res.ok) {
        setError(res.error)
        setCode('')
        window.setTimeout(() => codeRef.current?.focus(), 0)
        return
      }
      if (res.isNew) {
        setStep('name')
        apiFetch<MyCatalogs>('/api/catalogs/mine')
          .then(({ codes }) => setHasCodes(codes))
          .catch(() => {})
      }
      else finish()
    },
    [busy, finish, mobile, verifyOtp],
  )

  const saveName = async (skip?: boolean) => {
    const trimmed = name.trim()
    const membership = memberCode.trim()
    if (skip || !user || (!trimmed && !membership)) return finish()
    setBusy(true)
    if (membership) {
      const res = await joinCatalog(membership)
      if (!res.ok) {
        setBusy(false)
        return setError(res.error)
      }
      toast.success(membershipMessage(res))
    }
    try {
      if (trimmed) await updateProfile({ name: trimmed })
    } catch {
      // نام اختیاری است؛ خطا مانع ادامه نمی‌شود
    }
    setBusy(false)
    finish()
  }

  if (step === 'email') {
    return (
      <div>
        <Heading text={site.sms ? 'ورود با ایمیل و رمز عبور' : 'ورود مدیر فروشگاه'}>
          {site.sms ? (
            'این روش برای مدیران فروشگاه است. مشتری‌ها با شمارهٔ موبایل وارد می‌شوند.'
          ) : (
            <>
              برای خرید به حساب نیاز ندارید. سفارش قبلی را در{' '}
              <Link className="font-bold text-brand-text" href="/find-order">
                پیگیری سفارش
              </Link>{' '}
              ببینید.
            </>
          )}
        </Heading>
        <LoginForm redirectTo={redirectTo} />
        {site.sms && (
          <Button
            block
            className="mt-3"
            onClick={() => setStep('mobile')}
            size="lg"
            variant="tertiary"
          >
            ورود با شمارهٔ موبایل
          </Button>
        )}
      </div>
    )
  }

  if (step === 'name') {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault()
          void saveName()
        }}
      >
        <Heading text={`به ${site.name} خوش آمدید`}>
          حساب شما ساخته شد. برای شخصی‌سازی خرید، نام خود را وارد کنید.
        </Heading>
        <Input
          autoComplete="name"
          autoFocus
          label="نام و نام خانوادگی"
          maxLength={60}
          onChange={(e) => setName(e.target.value)}
          optional
          size="lg"
          value={name}
        />
        {hasCodes && (
          <div className="mt-4">
            <Input
              autoComplete="off"
              dir="ltr"
              error={error}
              label="کد عضویت ویژه"
              maxLength={40}
              onChange={(e) => {
                setMemberCode(e.target.value)
                if (error) setError(undefined)
              }}
              optional
              size="lg"
              value={memberCode}
            />
          </div>
        )}
        <Button
          block
          className="mt-5"
          disabled={!name.trim() && !memberCode.trim()}
          loading={busy}
          size="lg"
          type="submit"
          variant="primary"
        >
          ذخیره و ادامه
        </Button>
        <Button
          block
          className="mt-2"
          disabled={busy}
          onClick={() => void saveName(true)}
          size="lg"
          type="button"
          variant="tertiary"
        >
          فعلاً رد می‌شوم
        </Button>
      </form>
    )
  }

  if (step === 'code') {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault()
          void submitCode(code)
        }}
      >
        <Heading text="کد تأیید را وارد کنید">
          کد پنج‌رقمی به شمارهٔ{' '}
          <span className="ltr-nums font-bold text-foreground">{prettyMobile(mobile)}</span> پیامک
          شد.
        </Heading>

        <div dir="ltr" className="flex justify-center">
          <OtpInput
            autoFocus
            digits="fa"
            disabled={busy}
            error={error}
            id="otp-code"
            length={OTP_CODE_LENGTH}
            onChange={(v) => {
              setCode(v)
              if (error) setError(undefined)
            }}
            onComplete={(v) => void submitCode(v)}
            ref={codeRef}
            value={code}
          />
        </div>

        <Button
          block
          className="mt-6"
          disabled={code.length !== OTP_CODE_LENGTH}
          loading={busy}
          size="lg"
          type="submit"
          variant="primary"
        >
          تأیید و ادامه
        </Button>

        <div className="mt-5 flex items-center justify-between gap-3 text-sm">
          <button
            className="inline-flex min-h-11 items-center gap-1.5 font-bold text-brand-text"
            onClick={() => {
              setStep('mobile')
              setCode('')
              setError(undefined)
            }}
            type="button"
          >
            <Icon name="edit" size={18} />
            ویرایش شماره
          </button>
          {secondsLeft > 0 ? (
            <span
              aria-live="polite"
              className="inline-flex min-h-11 items-center gap-1.5 text-muted-foreground"
            >
              <Icon name="timer" size={18} />
              ارسال دوباره تا{' '}
              <span className="ltr-nums font-bold text-foreground">{formatClock(secondsLeft)}</span>
            </span>
          ) : (
            <button
              className="inline-flex min-h-11 items-center gap-1.5 font-bold text-brand-text disabled:opacity-50"
              disabled={busy}
              onClick={() => void sendCode(mobile, true)}
              type="button"
            >
              <Icon name="refund" size={18} />
              ارسال دوباره کد
            </button>
          )}
        </div>
      </form>
    )
  }

  return (
    <form onSubmit={submitMobile}>
      <Heading text="ورود یا ثبت‌نام">
        شمارهٔ موبایل خود را وارد کنید تا کد تأیید برایتان پیامک شود.
      </Heading>
      <MobileInput
        autoComplete="tel"
        autoFocus
        error={error}
        label="شمارهٔ موبایل"
        name="mobile"
        onValueChange={(value, valid) => {
          setMobile(value)
          setMobileValid(valid)
          if (error) setError(undefined)
        }}
        size="lg"
        value={mobile}
      />
      <Button
        block
        className="mt-5"
        loading={busy}
        size="lg"
        type="submit"
        variant="primary"
      >
        دریافت کد
      </Button>
      <p className="mt-4 text-center text-xs leading-6 text-muted-foreground">
        با ورود،{' '}
        <Link className="underline underline-offset-4" href="/terms">
          قوانین خرید
        </Link>{' '}
        و{' '}
        <Link className="underline underline-offset-4" href="/privacy">
          حریم خصوصی
        </Link>{' '}
        {site.name} را می‌پذیرید.
      </p>
      <div className="mt-4 border-t pt-2 text-center">
        <button
          className="min-h-11 px-3 text-sm font-bold text-muted-foreground hover:text-foreground"
          onClick={() => {
            setError(undefined)
            setStep('email')
          }}
          type="button"
        >
          ورود با ایمیل و رمز عبور
        </button>
      </div>
    </form>
  )
}
