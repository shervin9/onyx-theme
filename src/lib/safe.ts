/** مسیر بازگشت امن: فقط مسیر نسبی همین سایت (نه //دامنه یا http:)، وگرنه fallback */
export const safeRedirect = (redirectTo: string | null | undefined, fallback = '/') => {
  if (!redirectTo || typeof redirectTo !== 'string') return fallback
  const path = redirectTo.trim()
  if (!path.startsWith('/') || path.startsWith('//') || path.includes('\\') || /^\/[a-z]+:/i.test(path)) {
    return fallback
  }
  return path
}

const isPlainObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

/** ادغام عمیق ساده: مقدارهای source روی target؛ آرایه‌ها جایگزین می‌شوند */
export const deepMerge = <T extends Record<string, unknown>>(target: T, source: Partial<T>): T => {
  const out: Record<string, unknown> = { ...target }
  for (const [key, value] of Object.entries(source)) {
    out[key] = isPlainObject(value) && isPlainObject(out[key]) ? deepMerge(out[key] as Record<string, unknown>, value) : value
  }
  return out as T
}
