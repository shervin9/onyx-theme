import { redirect } from 'next/navigation'

/** نشانی قدیمی؛ فقط مدیر و کارمند رمز دارند و بازیابی‌اش در پنل است */
export default function ForgotPasswordPage() {
  redirect('/admin/forgot')
}
