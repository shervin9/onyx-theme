import { redirect } from 'next/navigation'

/** ثبت‌نام و ورود یکی است: با شمارهٔ موبایل و کد پیامکی. */
export default async function CreateAccount({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string }>
}) {
  const { redirect: redirectParam } = await searchParams
  redirect(redirectParam ? `/login?redirect=${encodeURIComponent(redirectParam)}` : '/login')
}
