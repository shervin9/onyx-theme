'use client'

import type { Product, Vehicle } from '@/payload-types'

import { Icon } from '@/components/icons/Icon'
import { useGarage } from '@/providers/Garage'
import { cn } from '@/utilities/cn'
import Link from 'next/link'
import React from 'react'

const vehiclesOf = (fitment: Product['fitment']) =>
  (fitment?.vehicles ?? []).filter((v): v is Vehicle => typeof v === 'object' && v !== null)

/** کادر «به ماشین شما می‌خورد؟» بر اساس خودروی گاراژ مشتری. */
export const FitCheck = ({ fitment }: { fitment: Product['fitment'] }) => {
  const { setSelectorOpen, vehicle } = useGarage()
  const universal = Boolean(fitment?.universal)
  const vehicles = vehiclesOf(fitment)

  if (!vehicle) {
    return (
      <button
        className="flex min-h-14 w-full items-center gap-3 rounded-2xl bg-brand-soft px-3.5 py-3 text-start text-sm text-brand-text ring-1 ring-brand/20 transition-colors hover:ring-brand/50"
        onClick={() => setSelectorOpen(true)}
        type="button"
      >
        <Icon className="shrink-0" name="car" size={26} />
        <span className="flex-1 leading-6">
          <strong className="block">به خودروی شما می‌خورد؟</strong>
          <span className="text-xs opacity-80">
            {universal
              ? 'یونیورسال است؛ برای پیشنهادهای دقیق‌تر خودرو را انتخاب کنید'
              : 'خودروی خود را انتخاب کنید تا بررسی کنیم'}
          </span>
        </span>
        <Icon className="shrink-0" name="chevron-left" size={18} />
      </button>
    )
  }

  const fits = universal || vehicles.some((v) => v.id === vehicle.id)
  return (
    <div
      className={cn(
        'flex min-h-14 items-center gap-3 rounded-2xl px-3.5 py-3 text-sm',
        fits ? 'bg-success text-success-foreground' : 'bg-warning text-deal-text',
      )}
    >
      <Icon className="shrink-0" name={fits ? 'success' : 'info'} size={26} />
      <p className="flex-1 leading-6">
        {fits ? (
          <>
            مناسب <strong>{vehicle.title}</strong> شماست{universal ? ' (یونیورسال)' : ''}.
          </>
        ) : (
          <>
            برای <strong>{vehicle.title}</strong> ثبت نشده؛ قبل از خرید با ما مشورت کنید.
          </>
        )}
      </p>
      <button
        className="-me-1 grid h-11 shrink-0 place-items-center rounded-xl px-2.5 text-xs font-bold underline-offset-4 hover:underline"
        onClick={() => setSelectorOpen(true)}
        type="button"
      >
        تغییر خودرو
      </button>
    </div>
  )
}

/** فهرست خودروهای سازگار (بخش «سازگاری با خودرو»). */
export const FitmentList = ({ fitment }: { fitment: Product['fitment'] }) => {
  const { vehicle } = useGarage()
  const vehicles = vehiclesOf(fitment)
  if (fitment?.universal) {
    return (
      <p className="flex items-center gap-2 text-sm">
        <Icon className="text-success-foreground" name="success" size={20} />
        یونیورسال — مناسب همهٔ خودروها
      </p>
    )
  }
  if (!vehicles.length)
    return <p className="text-sm text-muted-foreground">اطلاعات سازگاری ثبت نشده است.</p>
  return (
    <ul className="flex flex-wrap gap-2">
      {vehicles.map((v) => (
        <li key={v.id}>
          <Link
            className={cn(
              'flex h-11 items-center gap-1.5 rounded-full px-3.5 text-[13px] ring-1 ring-border transition-colors hover:ring-brand/50',
              vehicle?.id === v.id && 'bg-brand-soft font-bold text-brand-text ring-brand',
            )}
            href={`/shop?car=${encodeURIComponent(v.slug)}`}
          >
            <Icon name="car" size={16} />
            {v.title}
          </Link>
        </li>
      ))}
    </ul>
  )
}
