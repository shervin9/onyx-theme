import { toLatinDigits } from '../persian'

/** تلفن پشتیبانی واقعی؛ مقدار نمونه (۰۲۱-۰۰۰۰۰۰۰۰) یا خالی null است تا به مشتری نشان داده نشود */
export const realPhone = (value?: null | string) => {
  const phone = value?.trim()
  return phone && !/0{7}/.test(toLatinDigits(phone).replace(/\D/g, '')) ? phone : null
}
