import type { Metadata } from 'next'

import { KASHI_FIELD_RING } from '@/components/account/ui'
import { AppBar } from '@/components/AppBar'
import { LoginFlow } from '@/components/account/LoginFlow'
import { RenderParams } from '@/components/RenderParams'
import { redirect } from 'next/navigation'
import { safeRedirect } from '@/lib/safe'
import { getSite } from '@/lib/site'
import { getOptionalUser } from '@/components/account/server'

type Props = { searchParams: Promise<{ redirect?: string }> }

export default async function Login({ searchParams }: Props) {
  const { redirect: redirectParam } = await searchParams
  const redirectTo = safeRedirect(redirectParam, '/account')

  const { user } = await getOptionalUser()

  if (user) redirect(redirectTo)

  return (
    <>
      <AppBar fallbackHref="/" title="ورود به حساب" />
      <div className="container py-6 lg:py-16">
        <div className="mx-auto w-full max-w-md">
          <RenderParams className="mb-4" />
          <div className={`surface p-5 sm:p-8 ${KASHI_FIELD_RING}`}>
            <LoginFlow redirectTo={redirectTo} />
          </div>
        </div>
      </div>
    </>
  )
}

export const generateMetadata = async (): Promise<Metadata> => {
  const site = await getSite()
  return {
    description: site.sms
      ? `با شمارهٔ موبایل و کد پیامکی وارد ${site.name} شوید.`
      : `ورود مدیر ${site.name}`,
    robots: { index: false },
    title: 'ورود',
  }
}
