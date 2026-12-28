import type { IconName } from '@kashi-ui/icons'

/** آیکون‌های قابل انتخاب برای دسته‌بندی‌ها (از مجموعهٔ آیکون کاشی؛ هر کدام در scripts/build-icons.mjs هم باشد) */
export const categoryIconOptions: { label: string; value: IconName }[] = [
  { label: 'چادر', value: 'tent' },
  { label: 'کوله‌پشتی', value: 'backpack' },
  { label: 'کیسه‌خواب', value: 'sleeping-bag' },
  { label: 'کفش کوهنوردی', value: 'boot' },
  { label: 'پوشاک', value: 'jacket' },
  { label: 'کلاه', value: 'hat' },
  { label: 'آشپزی کمپ', value: 'kettle' },
  { label: 'آتش و گرما', value: 'campfire' },
  { label: 'نور و چراغ', value: 'flashlight' },
  { label: 'مسیریابی', value: 'compass' },
  { label: 'کوه', value: 'mountain' },
  { label: 'پیاده‌روی', value: 'hiking' },
  { label: 'کمک‌های اولیه', value: 'first-aid' },
  { label: 'طناب و ابزار', value: 'rope' },
  { label: 'چاقو', value: 'knife' },
  { label: 'قمقمه', value: 'bottle' },
  { label: 'صندلی کمپ', value: 'chair' },
  { label: 'دوربین شکاری', value: 'binoculars' },
  { label: 'هدیه', value: 'gift' },
]
