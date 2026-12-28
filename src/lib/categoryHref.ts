/** صفحهٔ دسته؛ نشانی ثابت و قابل ایندکس. فیلترهای بیشتر در /shop?category=… می‌روند. */
export const categoryHref = (category: { id: number; slug?: null | string }) =>
  category.slug ? `/category/${category.slug}` : `/shop?category=${category.id}`
