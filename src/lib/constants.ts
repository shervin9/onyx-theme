export type SortKey = 'cheapest' | 'discount' | 'expensive' | 'newest'

export type SortOption = {
  label: string
  value: SortKey
}

export const DEFAULT_SORT: SortKey = 'newest'

export const sorting: SortOption[] = [
  { label: 'جدیدترین', value: 'newest' },
  { label: 'ارزان‌ترین', value: 'cheapest' },
  { label: 'گران‌ترین', value: 'expensive' },
  { label: 'بیشترین تخفیف', value: 'discount' },
]

/** حداکثر عمر کش داده‌های فهرستی (ثانیه)؛ تغییرات پنل با تگ کش زودتر اعمال می‌شوند */
export const LIST_CACHE_SECONDS = 300
