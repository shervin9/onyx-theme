import type { DataFromCollectionSlug, DataFromGlobalSlug, TypedUser } from 'payload'

/**
 * تایپ سندهای هسته از خود Payload گرفته می‌شود: داخل یک فروشگاه همان تایپ‌های تولیدی
 * (payload-types.ts) است و در typecheck مستقل پکیج، حالت عمومی. هسته payload-types اپ را import نمی‌کند.
 */
export type Campaign = DataFromCollectionSlug<'campaigns'>
export type Coupon = DataFromCollectionSlug<'coupons'>
export type Order = DataFromCollectionSlug<'orders'>
export type Page = DataFromCollectionSlug<'pages'>
export type Product = DataFromCollectionSlug<'products'>
export type Transaction = DataFromCollectionSlug<'transactions'>
export type ShopSettings = DataFromGlobalSlug<'shop-settings'>
export type User = TypedUser
