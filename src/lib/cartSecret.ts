/** secret سبد مهمان که پلاگین فروشگاه در localStorage نگه می‌دارد (برای endpointهای سبد) */
export const cartSecret = () => {
  try {
    return localStorage.getItem('cart_secret') ?? undefined
  } catch {
    return undefined
  }
}
