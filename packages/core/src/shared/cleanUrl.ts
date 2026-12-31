/** لینکی که از ChatGPT کپی شده برچسب ردیابی دارد؛ همان نشانی بدون برچسب. utmهای خود فروشگاه می‌مانند. */
export const cleanUrl = <T>(value: T): T => {
  if (typeof value !== 'string' || !/[?&]utm_source=(chatgpt|openai)(\.com)?(&|#|$)/i.test(value)) return value
  const [, base = '', query = '', hash = ''] = /^([^?#]*)\??([^#]*)(.*)$/.exec(value) ?? []
  const rest = query.split('&').filter((part) => part && !/^utm_/i.test(part))
  return `${base}${rest.length ? `?${rest.join('&')}` : ''}${hash}` as T
}
