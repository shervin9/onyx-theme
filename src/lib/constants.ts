export type SortKey = 'cheapest' | 'discount' | 'expensive' | 'newest'

export type SortOption = {
  label: string
  /** مقدار sort در Payload؛ مرتب‌سازی تخفیف جداگانه (در حافظه) انجام می‌شود */
  payloadSort: string
  value: SortKey
}

export const DEFAULT_SORT: SortKey = 'newest'

export const sorting: SortOption[] = [
  { label: 'جدیدترین', payloadSort: '-createdAt', value: 'newest' },
  { label: 'ارزان‌ترین', payloadSort: 'priceInIRT', value: 'cheapest' },
  { label: 'گران‌ترین', payloadSort: '-priceInIRT', value: 'expensive' },
  { label: 'بیشترین تخفیف', payloadSort: '-compareAtPrice', value: 'discount' },
]

/** حداکثر عمر کش داده‌های فهرستی (ثانیه)؛ تغییرات پنل با تگ کش زودتر اعمال می‌شوند */
export const LIST_CACHE_SECONDS = 300
