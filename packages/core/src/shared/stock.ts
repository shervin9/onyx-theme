type Stocked = { enableVariants?: boolean | null; inventory?: null | number; variants?: unknown }

/**
 * موجودی دارد؟ تنها قاعدهٔ «ناموجود» برای کارت، صفحهٔ محصول، فهرست و پنل.
 * تنوع‌دار: حداقل یک تنوع موجود. تنوع روشن ولی بدون هیچ تنوعی مثل محصول ساده فروخته می‌شود.
 */
export const inStock = (product: Stocked) => {
  const docs = product.enableVariants ? (product.variants as null | { docs?: unknown[] } | undefined)?.docs : undefined
  if (!docs?.length) return (product.inventory ?? 0) > 0
  return docs.some((v) => typeof v === 'object' && ((v as null | Stocked)?.inventory ?? 0) > 0)
}
