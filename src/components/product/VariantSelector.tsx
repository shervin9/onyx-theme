'use client'

import { cn } from '@/utilities/cn'
import React from 'react'

import { usePdp } from './context'

/** چیپ‌های انتخاب تنوع؛ با لمس زودهنگام «افزودن» به رنگ هشدار برجسته می‌شود. */
export const VariantOptions = ({ onPicked }: { onPicked?: () => void }) => {
  const { groups, pick, selected } = usePdp()
  return (
    <div className="flex flex-col gap-4">
      {groups.map((group) => {
        const current = group.options.find((o) => o.id === selected[group.id])
        return (
          <fieldset key={group.id}>
            <legend className="mb-2.5 text-sm font-bold">
              {group.label}
              {current && (
                <span className="ms-1 font-normal text-muted-foreground">: {current.label}</span>
              )}
            </legend>
            <div className="flex flex-wrap gap-2">
              {group.options.map((option) => {
                const active = selected[group.id] === option.id
                return (
                  <button
                    aria-label={option.available ? undefined : `${option.label} (ناموجود)`}
                    aria-pressed={active}
                    className={cn(
                      'h-11 min-w-11 rounded-xl px-4 text-sm font-bold ring-1 transition-colors',
                      active
                        ? 'bg-brand-soft text-brand-text ring-2 ring-brand'
                        : 'bg-card ring-border hover:ring-brand/50',
                      !option.available &&
                        'text-muted-foreground line-through decoration-1 opacity-60',
                    )}
                    key={option.id}
                    onClick={() => {
                      pick(group.id, option.id)
                      onPicked?.()
                    }}
                    title={option.available ? option.label : `${option.label} (ناموجود)`}
                    type="button"
                  >
                    {option.label}
                  </button>
                )
              })}
            </div>
          </fieldset>
        )
      })}
    </div>
  )
}

export const VariantSelector = () => {
  const { groups, pickerHint } = usePdp()
  if (!groups.length) return null
  return (
    <div
      className={cn(
        '-mx-3 scroll-mt-40 rounded-2xl p-3 transition-colors duration-300',
        pickerHint && 'bg-warning ring-1 ring-deal/40',
      )}
      id="pdp-variants"
    >
      <VariantOptions />
      {pickerHint && (
        <p className="mt-3 text-xs font-bold text-deal-text">
          برای افزودن به سبد، ابتدا یک گزینه را انتخاب کنید.
        </p>
      )}
    </div>
  )
}
