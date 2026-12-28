import type { Product, Vehicle } from '@/payload-types'

import { toPersianDigits } from '@onyx/core/persian'
import React from 'react'
import { siteConfig } from '@/site.config'

const fitmentSummary = (fitment: Product['fitment']) => {
  if (fitment?.universal) return 'یونیورسال — همهٔ خودروها'
  const vehicles = (fitment?.vehicles ?? []).filter(
    (v): v is Vehicle => typeof v === 'object' && v !== null,
  )
  if (!vehicles.length) return undefined
  const names = vehicles
    .slice(0, 3)
    .map((v) => v.title)
    .join('، ')
  return vehicles.length > 3
    ? `${names} و ${toPersianDigits(vehicles.length - 3)} خودروی دیگر`
    : names
}

const persianValue = (value: string) =>
  /[a-z]/i.test(value.replace(/(\d)\s*x\s*(?=\d)/gi, '$1')) ? value : toPersianDigits(value.replace(/(\d)\s*x\s*(?=\d)/gi, '$1×'))

/** کد، اصالت و گارانتی کنار قیمت آمده‌اند و اینجا تکرار نمی‌شوند */
export const specRows = (product: Product) =>
  [
    ['برند', product.manufacturer],
    // رقم‌ها فارسی می‌شوند؛ مقدارهای لاتین مثل IPX4 و USB-C دست نمی‌خورند
    ...(product.specs ?? []).map((row) => [row.title, persianValue(row.value)]),
    ...(siteConfig.features.vehicles
      ? ([
          ['نصب', product.installable ? 'نصب در محل (تهران)' : 'بدون خدمات نصب'],
          ['سازگاری', fitmentSummary(product.fitment)],
        ] as [string, string][])
      : []),
  ].filter(([, value]) => Boolean(value)) as [string, React.ReactNode][]

/** برند بالای صفحه هست؛ بخش مشخصات فقط با داشتن ردیف دیگری نشان داده می‌شود */
export const hasSpecs = (product: Product) =>
  siteConfig.features.vehicles || Boolean(product.specs?.length)

/** جدول مشخصات فنی */
export const ProductSpecs = ({ product }: { product: Product }) => {
  const rows = specRows(product)
  return (
    <table className="w-full text-[15px]">
      <tbody>
        {rows.map(([label, value]) => (
          <tr className="border-b last:border-b-0" key={label}>
            <th
              className="w-[38%] py-3 pe-4 text-start align-top font-medium text-muted-foreground"
              scope="row"
            >
              {label}
            </th>
            <td className="py-3 leading-6">{value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
