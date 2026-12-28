/** قاعدهٔ ارسال رایگان (مشترک سرور و مرورگر): آستانهٔ مثبت و جمع سبد برابر یا بیشتر از آن */
export const qualifiesForFreeShipping = (subtotal: number, threshold?: number | null) =>
  Boolean(threshold && threshold > 0 && subtotal >= threshold)
