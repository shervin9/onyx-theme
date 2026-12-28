/**
 * هویت سایت — تنها جایی که نام، دامنه، متن‌های پایه و رنگ‌های «بیرون از CSS» تعریف می‌شوند.
 *
 * برای ساختن فروشگاه جدید از این قالب، این فایل و `storefronts/<store>/src/theme/theme.css` را عوض کنید
 * (راهنمای کامل: docs/NEW-STORE.md در ریشه). تنظیماتی که مدیر باید بدون انتشار عوض کند
 * (تلفن پشتیبانی، اینماد، هزینهٔ ارسال، کلید پستکس…) در پنل و globalهای Payload هستند، نه اینجا.
 *
 * این فایل نباید چیزی import کند: اسکریپت‌های Node (scripts/brand) هم مستقیم آن را می‌خوانند.
 */
export const siteConfig = {
  /** نام کامل فارسی؛ در عنوان صفحه‌ها، پیامک‌ها و متا */
  name: 'فروشگاه نمونه',
  /** برند واقعی ندارد؛ راه‌انداز پنل قدم «هویت» را نشان می‌دهد. در فروشگاه واقعی این خط نباشد. */
  template: true,
  /** نام کوتاه (PWA، فرستندهٔ پیش‌فرض مرسوله) */
  shortName: 'فروشگاه نمونه',
  /** نام لاتین/نشان‌واژه */
  latinName: 'starter',
  /** شعار کوتاه کنار لوگو و در عنوان صفحهٔ اول */
  tagline: 'قالب پایهٔ Onyx Commerce',
  /** توضیح پیش‌فرض متا و فوتر */
  description:
    'فروشگاه نمونه روی Onyx Commerce؛ قالب پایه برای ساختن فروشگاه تازه.',
  /** دامنهٔ اصلی بدون پروتکل؛ نشانی کامل سرور از NEXT_PUBLIC_SERVER_URL می‌آید */
  domain: 'example.com',
  locale: { dir: 'rtl', lang: 'fa' },

  /**
   * بخش‌های اختیاری قالب. «vehicles»: خودروی من، فیلتر و سازگاری خودرو، گاراژ و یادآورها.
   * خاموش: رابط آن پنهان می‌شود و کالکشن‌هایش در پنل دیده نمی‌شوند (جدول‌ها می‌مانند و خالی‌اند).
   */
  features: { vehicles: false as boolean },

  /**
   * پیشوند کلیدهای localStorage و شناسه‌های بیرونی (مثل custom_channel پستکس).
   * پس از انتشار عوضش نکنید: سبد/گاراژ ذخیره‌شدهٔ کاربران گم می‌شود.
   */
  storagePrefix: 'starter',

  /**
   * رنگ‌ها برای جاهایی که CSS در دسترس نیست (manifest، پنل مدیریت، آیکون‌ها، تصویر OG، لوتی).
   * باید با `src/theme/theme.css` هم‌خوان باشند.
   */
  colors: {
    brand: '#262A33',
    deal: '#E51D2A',
    /** پس‌زمینهٔ تیرهٔ بنر اصلی و تصویر OG */
    ink: '#1C1F26',
  },

  /** فایل‌های هویت بصری (خروجی scripts/brand/build.mjs در public/brand) */
  assets: {
    appIcon: '/brand/app-icon.png',
    appIcon1024: '/brand/app-icon-1024.png',
    icon192: '/brand/icon-192.png',
    icon512: '/brand/icon-512.png',
    ogImage: '/og.png',
  },
} as const

export type SiteConfig = typeof siteConfig

/** کلید localStorage با پیشوند سایت؛ مثلاً storageKey('garage') ← «starter-garage» */
export const storageKey = (key: string) => `${siteConfig.storagePrefix}-${key}`

/** «عنوان | نام سایت» */
export const withSiteName = (title?: string | null) =>
  title ? `${title} | ${siteConfig.name}` : siteConfig.name
