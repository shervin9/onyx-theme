import { cn } from '@/utilities/cn'
import React from 'react'

/** کارت محتوای صفحه‌های حساب (تیتر + اکشن اختیاری) */
export const Panel = ({
  action,
  children,
  className,
  title,
}: {
  action?: React.ReactNode
  children: React.ReactNode
  className?: string
  title?: React.ReactNode
}) => (
  <section className={cn('surface p-4 sm:p-6', className)}>
    {(title || action) && (
      <div className="mb-4 flex min-h-9 items-center justify-between gap-3">
        <h2 className="text-base font-black sm:text-lg">{title}</h2>
        {action}
      </div>
    )}
    {children}
  </section>
)

/** عنوان صفحه در دسکتاپ (در موبایل AppBar عنوان را نشان می‌دهد) */
export const PageTitle = ({
  children,
  sub,
}: {
  children: React.ReactNode
  sub?: React.ReactNode
}) => (
  <div className="mb-4 hidden lg:block">
    <h1 className="text-2xl font-black">{children}</h1>
    {sub && <p className="mt-1 text-sm text-muted-foreground">{sub}</p>}
  </div>
)

/** Kashi فوکوس را روی خود فیلد نشان می‌دهد؛ حلقهٔ سراسری input در globals.css (خارج از layer) دومین کادر ایجاد می‌کرد؛ برای غلبه بر آن `!` لازم است. */
export const KASHI_FIELD_RING = '[&_input:focus-visible]:[box-shadow:none]!'

export { EmptyState } from '@/components/ui/empty-state'
