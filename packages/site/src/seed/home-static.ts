import { RequiredDataFromCollectionSlug } from 'payload'

/** صفحهٔ اول پیش‌فرض، وقتی هنوز صفحه‌ای با اسلاگ home در CMS ساخته نشده است. */
export const homeStaticData: () => RequiredDataFromCollectionSlug<'pages'> = () => ({
  slug: 'home',
  _status: 'published',
  title: 'صفحهٔ اصلی',
  hero: { type: 'none' },
  layout: [
    {
      blockType: 'productRail',
      kicker: 'تازه رسیده‌ها',
      limit: 12,
      source: 'latest',
      style: 'plain',
      title: 'جدیدترین محصولات',
    },
  ],
})
