'use client'

import { Icon } from '@/components/icons/Icon'
import { toLatinDigits, toPersianDigits } from '@onyx/core/persian'
import { cn } from '@/utilities/cn'
import { Checkbox, Input, Slider, Switch } from '@kashi-ui/react'
import React, { useRef, useState } from 'react'

import { useListing } from './context'
import { formatNumber } from '@onyx/core/shared'

/** ردیف چک‌باکس با تعداد اختیاری؛ ارتفاع ≥ ۴۴px */
export const CheckRow = ({
  checked,
  count,
  label,
  onChange,
}: {
  checked: boolean
  count?: number
  label: string
  onChange: (checked: boolean) => void
}) => (
  <Checkbox
    checked={checked}
    classNames={{ root: 'min-h-11 w-full items-center [&>.k-check__text]:flex-1' }}
    label={
      <span className="flex w-full items-center justify-between gap-2">
        <span>{label}</span>
        {count !== undefined && (
          <span className="text-xs text-muted-foreground">{toPersianDigits(count)}</span>
        )}
      </span>
    }
    onChange={(e) => onChange(e.target.checked)}
  />
)

/** کادر جستجوی داخل فهرست‌های بلند (برند، دسته، خودرو) */
export const FilterSearch = ({
  onChange,
  placeholder,
  value,
}: {
  onChange: (v: string) => void
  placeholder: string
  value: string
}) => (
  <Input
    addonStart={<Icon name="search" size={18} />}
    aria-label={placeholder}
    clearable
    onChange={(e) => onChange(e.target.value)}
    onClear={() => onChange('')}
    placeholder={placeholder}
    size="md"
    type="search"
    value={value}
  />
)

export const CategoryOptions = ({ query = '' }: { query?: string }) => {
  const { facets, navigate, params } = useListing()
  const list = facets.categories.filter((c) => c.title.includes(query.trim()))

  if (!list.length)
    return <p className="py-8 text-center text-sm text-muted-foreground">دسته‌بندی‌ای پیدا نشد</p>

  return (
    <div className="flex flex-col">
      {list.map((c) => {
        const id = String(c.id)
        return (
          <CheckRow
            checked={params.category.includes(id)}
            key={c.id}
            label={c.title}
            onChange={(on) =>
              navigate({
                category: on ? [...params.category, id] : params.category.filter((x) => x !== id),
              })
            }
          />
        )
      })}
    </div>
  )
}

export const BrandOptions = ({ query = '' }: { query?: string }) => {
  const { facets, navigate, params } = useListing()
  const q = query.trim().toLowerCase()
  const list = facets.brands.filter((b) => b.name.toLowerCase().includes(q))

  if (!list.length)
    return <p className="py-8 text-center text-sm text-muted-foreground">برندی پیدا نشد</p>

  return (
    <div className="flex flex-col">
      {list.map((b) => (
        <CheckRow
          checked={params.brand.includes(b.name)}
          count={b.count}
          key={b.name}
          label={b.name}
          onChange={(on) =>
            navigate({
              brand: on ? [...params.brand, b.name] : params.brand.filter((x) => x !== b.name),
            })
          }
        />
      ))}
    </div>
  )
}

/** یک کادر قیمت که هنگام تایپ متن خام نگه می‌دارد و روی blur/Enter مقدار را اعمال می‌کند. */
const PriceBox = ({
  label,
  max,
  min,
  onCommit,
  value,
}: {
  label: string
  max: number
  min: number
  onCommit: (n: number) => void
  value: number
}) => {
  const [text, setText] = useState<null | string>(null)

  const commit = () => {
    if (text === null) return
    const n = Number(toLatinDigits(text).replace(/\D/g, ''))
    setText(null)
    if (text.trim() === '' || !Number.isFinite(n)) return
    onCommit(Math.min(max, Math.max(min, n)))
  }

  return (
    <Input
      addonStart={<span className="text-xs">{label}</span>}
      aria-label={`${label} قیمت`}
      inputMode="numeric"
      onBlur={commit}
      onChange={(e) => setText(e.target.value)}
      onFocus={(e) => e.target.select()}
      onKeyDown={(e) => e.key === 'Enter' && commit()}
      size="md"
      value={text ?? formatNumber(value)}
    />
  )
}

export const PriceFilter = () => {
  const { facets, navigate, params } = useListing()
  const { max: top, min: bottom } = facets.price
  const lo = Math.max(params.min ?? bottom, bottom)
  const hi = Math.min(params.max ?? top, top)

  // پیش‌نویس در حین کشیدن اسلایدر؛ با رسیدن مقدار جدید از نشانی صفحه پاک می‌شود
  const [draft, setDraft] = useState<[number, number] | null>(null)
  const [seen, setSeen] = useState(`${lo}-${hi}`)
  if (seen !== `${lo}-${hi}`) {
    setSeen(`${lo}-${hi}`)
    setDraft(null)
  }
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const commit = (a: number, b: number) => {
    clearTimeout(timer.current)
    navigate({ max: b >= top ? undefined : b, min: a <= bottom ? undefined : a })
  }

  const slide = ([a, b]: [number, number]) => {
    setDraft([a, b])
    clearTimeout(timer.current)
    timer.current = setTimeout(() => commit(a, b), 450)
  }

  const [a, b] = draft ?? [lo, hi]

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-2">
        <PriceBox label="از" max={b} min={bottom} onCommit={(n) => commit(n, b)} value={a} />
        <PriceBox label="تا" max={top} min={a} onCommit={(n) => commit(a, n)} value={b} />
      </div>
      <div className="px-1.5">
        <Slider
          max={top}
          min={bottom}
          onChange={slide}
          showValue={false}
          step={10_000}
          value={[a, b]}
        />
      </div>
      <p className="text-xs text-muted-foreground">قیمت‌ها به تومان</p>
    </div>
  )
}

export const priceSummary = (min?: number, max?: number) =>
  min && max
    ? `${formatNumber(min)} تا ${formatNumber(max)}`
    : min
      ? `از ${formatNumber(min)}`
      : max
        ? `تا ${formatNumber(max)}`
        : undefined

export const StockSwitchRow = ({ className }: { className?: string }) => {
  const { navigate, params } = useListing()
  return (
    <Switch
      checked={params.inStock}
      classNames={{
        label: 'text-sm font-bold',
        root: cn('min-h-14 w-full items-center [&>.k-check__text]:flex-1', className),
      }}
      label="فقط کالاهای موجود"
      labelPosition="start"
      onChange={(e) => navigate({ inStock: e.target.checked })}
    />
  )
}
