/**
 * صفحاتی که در موبایل نوار بالای اختصاصی خودشان را دارند (AppBar، دکمهٔ خرید چسبان)
 * و بنابراین هدر سراسری و نوار ناوبری پایین در آن‌ها مخفی می‌شود.
 */
export const isImmersiveRoute = (pathname: string) =>
  pathname === '/cart' || pathname.startsWith('/products/') || pathname.startsWith('/checkout')

/** مراحل پرداخت هدر را در همهٔ اندازه‌ها مخفی می‌کنند (FlowAppBar جایگزین است). */
export const isFlowRoute = (pathname: string) => pathname.startsWith('/checkout')

/**
 * صفحاتی که در موبایل به‌جای هدر سراسری، AppBar خودشان را نشان می‌دهند
 * (فهرست محصولات و جستجو هم مثل ایران‌اسپورتر نوار بالای اختصاصی دارند؛ نوار پایین می‌ماند).
 */
const OWN_APPBAR_PREFIXES = [
  '/shop',
  '/category/',
  '/search',
  '/login',
  '/create-account',
  '/forgot-password',
  '/logout',
  '/account',
  '/orders',
  '/find-order',
]

export const hasMobileAppBar = (pathname: string) =>
  isImmersiveRoute(pathname) || OWN_APPBAR_PREFIXES.some((p) => pathname.startsWith(p))
