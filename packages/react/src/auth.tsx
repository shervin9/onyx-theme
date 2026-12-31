'use client'

import { ApiError, apiFetch } from '@onyx/core/shared'
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'

/** حداقل فیلدهای کاربر؛ فروشگاه می‌تواند تایپ کامل خودش را به useAuth بدهد */
export type OnyxUser = {
  id: number | string
  name?: string | null
  email?: string | null
  mobile?: string | null
  roles?: string[] | null
  /** کاتالوگ‌های فعال مشتری (محصولات ویژه) */
  catalogs?: unknown[] | null
}

export type JoinCatalogResult =
  | { error: string; ok: false }
  | { ok: true; status: 'approved' | 'pending'; title: string }

export type OtpRequestResult = { error?: string; ok: boolean; resendIn?: number }

export type OtpVerifyResult<U = OnyxUser> =
  | { error: string; ok: false }
  | { isNew: boolean; ok: true; user: U }

type AuthStatus = 'loggedIn' | 'loggedOut' | undefined

export type AuthContext<U extends OnyxUser = OnyxUser> = {
  /** عضویت در کاتالوگ با کد؛ اگر فعال شد کاربر جاری هم تازه می‌شود */
  joinCatalog: (code: string) => Promise<JoinCatalogResult>
  /** ورود با ایمیل و گذرواژه (مسیر فرعی مدیران) */
  login: (args: { email: string; password: string }) => Promise<U>
  /** «already»: نشستی باز نبود */
  logout: () => Promise<'already' | 'done'>
  /** ارسال کد یک‌بارمصرف پیامکی به موبایل */
  requestOtp: (mobile: string) => Promise<OtpRequestResult>
  setUser: (user: U | null) => void
  /** ویرایش فیلدهای حساب کاربر جاری (مثلاً نام) */
  updateProfile: (data: Partial<Pick<U, 'email' | 'name'>>) => Promise<U>
  /** فقط لحظهٔ ورود/خروج را نشان می‌دهد (برای effectهایی که یک بار اجرا می‌شوند) */
  status: AuthStatus
  /** undefined یعنی هنوز معلوم نیست؛ null یعنی مهمان */
  user?: U | null
  /** بررسی کد و ورود (اگر حساب نباشد ساخته می‌شود) */
  verifyOtp: (mobile: string, code: string) => Promise<OtpVerifyResult<U>>
}

const Context = createContext({} as AuthContext)

const errorMessage = (err: unknown, fallback: string) => (err instanceof ApiError ? err.message : fallback)

/** کاربر جاری و ورود پیامکی؛ همهٔ درخواست‌ها با کوکی نشست فروشگاه */
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<OnyxUser | null>()
  const [status, setStatus] = useState<AuthStatus>()

  const signedIn = useCallback((next: OnyxUser) => {
    setUser(next)
    setStatus('loggedIn')
  }, [])

  const login = useCallback<AuthContext['login']>(
    async ({ email, password }) => {
      const { user: next } = await apiFetch<{ user: OnyxUser }>('/api/users/login', { body: { email, password } })
      signedIn(next)
      return next
    },
    [signedIn],
  )

  const requestOtp = useCallback<AuthContext['requestOtp']>(async (mobile) => {
    try {
      const { resendIn } = await apiFetch<{ resendIn?: number }>('/api/otp/request', { body: { mobile } })
      return { ok: true, resendIn }
    } catch (err) {
      const retryAfter = err instanceof ApiError ? (err.data.retryAfter as number | undefined) : undefined
      return { error: errorMessage(err, 'ارسال کد ناموفق بود.'), ok: false, resendIn: retryAfter }
    }
  }, [])

  const verifyOtp = useCallback<AuthContext['verifyOtp']>(
    async (mobile, code) => {
      try {
        const json = await apiFetch<{ isNew?: boolean; user: OnyxUser }>('/api/otp/verify', { body: { code, mobile } })
        signedIn(json.user)
        return { isNew: Boolean(json.isNew), ok: true, user: json.user }
      } catch (err) {
        return { error: errorMessage(err, 'کد واردشده درست نیست.'), ok: false }
      }
    },
    [signedIn],
  )

  const joinCatalog = useCallback<AuthContext['joinCatalog']>(async (code) => {
    try {
      const res = await apiFetch<{ status: 'approved' | 'pending'; title: string }>('/api/catalogs/join', {
        body: { code },
      })
      if (res.status === 'approved') {
        const { user: me } = await apiFetch<{ user?: OnyxUser | null }>('/api/users/me')
        if (me) setUser(me)
      }
      return { ok: true, ...res }
    } catch (err) {
      return { error: errorMessage(err, 'ثبت کد ناموفق بود.'), ok: false }
    }
  }, [])

  const updateProfile = useCallback<AuthContext['updateProfile']>(
    async (data) => {
      if (!user) throw new Error('ابتدا وارد حساب شوید.')
      const { doc } = await apiFetch<{ doc: OnyxUser }>(`/api/users/${user.id}`, { body: data, method: 'PATCH' })
      setUser(doc)
      return doc
    },
    [user],
  )

  const logout = useCallback<AuthContext['logout']>(async () => {
    let result: 'already' | 'done' = 'done'
    try {
      await apiFetch('/api/users/logout', { method: 'POST' })
    } catch (err) {
      // ۴۰۰ یعنی کاربری وارد نیست؛ بقیه یعنی نشست هنوز باز است
      if (!(err instanceof ApiError) || err.status !== 400) throw new Error('هنگام خروج از حساب خطایی رخ داد.')
      result = 'already'
    }
    setUser(null)
    setStatus('loggedOut')
    return result
  }, [])

  useEffect(() => {
    apiFetch<{ user?: OnyxUser | null }>('/api/users/me')
      .then(({ user: me }) => {
        setUser(me ?? null)
        setStatus(me ? 'loggedIn' : undefined)
      })
      .catch(() => setUser(null))
  }, [])

  return (
    <Context.Provider value={{ joinCatalog, login, logout, requestOtp, setUser, status, updateProfile, user, verifyOtp }}>
      {children}
    </Context.Provider>
  )
}

/** کاربر جاری؛ تایپ کامل کاربر فروشگاه را بدهید: useAuth<User>() */
export const useAuth = <U extends OnyxUser = OnyxUser>() => useContext(Context) as unknown as AuthContext<U>
