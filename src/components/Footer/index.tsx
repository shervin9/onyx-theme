import type { Footer } from '@/payload-types'

import { BrandLogo } from '@/components/icons/logo'
import { CMSLink } from '@/components/Link'
import { getCategories } from '@/lib/categories'
import { categoryHref } from '@/lib/categoryHref'
import { ThemeSelector } from '@/providers/Theme/ThemeSelector'
import { siteConfig } from '@/site.config'
import { getSite } from '@/lib/site'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { toPersianDigits } from '@onyx/core/persian'
import { phoneList } from '@onyx/core/shared'
import Link from 'next/link'
import React, { Suspense } from 'react'

import { EnamadSeal } from './EnamadSeal.client'

const linkClass =
  'flex min-h-10 items-center text-[15px] text-white/75 underline-offset-4 hover:text-white hover:underline lg:min-h-8'

const Column = ({
  children,
  className,
  title,
}: {
  children: React.ReactNode
  className?: string
  title: string
}) => (
  <nav aria-label={title} className={className}>
    <p className="mb-2 font-bold text-white">{title}</p>
    {children}
  </nav>
)

/** فوتر روی زمینهٔ برند (data-theme تیره تا لوگو و فرم‌ها نسخهٔ روشن خود را بگیرند) */
export async function Footer() {
  const [site, footer, settings, categories] = await Promise.all([
    getSite(),
    getCachedGlobal('footer', 1)() as Promise<Footer>,
    getCachedGlobal('shop-settings')(),
    getCategories(),
  ])
  const year = new Intl.DateTimeFormat('fa-IR-u-nu-latn', { timeZone: 'Asia/Tehran', year: 'numeric' })
    .format(new Date())
    .replace(/\D/g, '')
  const fixed = ['/find-order', '/contact', '/shop']
  const guides = (footer.navItems ?? []).filter((item) => !fixed.includes(item.link.url ?? ''))
  const phones = phoneList(settings?.supportPhone)

  return (
    <footer className="mt-20 bg-(--footer) text-white sm:mt-28" data-theme="dark">
      <div className="container grid grid-cols-2 gap-x-6 gap-y-10 py-12 lg:grid-cols-[1.7fr_1fr_1fr_1fr] lg:py-16">
        <div className="col-span-2 lg:col-span-1">
          <Link aria-label={site.name} className="inline-block" href="/">
            <BrandLogo />
          </Link>
          <p className="mt-5 max-w-sm text-[15px] leading-7 text-white/75">
            {site.description}
          </p>
          {phones.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-x-6">
              {phones.map(({ href, label }) => (
                <a className="inline-flex min-h-11 items-center text-lg font-bold" href={href} key={href}>
                  <span className="ltr-nums">{toPersianDigits(label)}</span>
                </a>
              ))}
            </div>
          )}
          {/* کد رسمی اینماد فقط از پنل مدیریت (دسترسی مدیر) وارد می‌شود */}
          {settings?.enamadCode && <EnamadSeal html={settings.enamadCode} />}
        </div>

        {/* موبایل: دسته‌ها در نوار پایین هستند، پس فوتر کوتاه می‌ماند */}
        <Column className="max-lg:hidden" title="خرید">
          <Link className={linkClass} href="/shop">
            همهٔ محصولات
          </Link>
          {categories.slice(0, 7).map((c) => (
            <Link className={linkClass} href={categoryHref(c)} key={c.id}>
              {c.title}
            </Link>
          ))}
        </Column>

        <Column title="سفارش و پشتیبانی">
          <Link className={linkClass} href="/find-order">
            پیگیری سفارش
          </Link>
          {/* بدون پیامک، مشتری حساب ندارد */}
          {site.sms && (
            <>
              <Link className={linkClass} href="/orders">
                سفارش‌های من
              </Link>
              <Link className={linkClass} href="/account">
                حساب کاربری
              </Link>
            </>
          )}
          <Link className={linkClass} href="/contact">
            تماس با ما
          </Link>
          {siteConfig.features.vehicles && (
            <Link className={linkClass} href="/categories">
              خرید بر اساس خودرو
            </Link>
          )}
        </Column>

        {guides.length > 0 && (
          <Column title="راهنما">
            {guides.map((item) => (
              <CMSLink appearance="inline" className={linkClass} key={item.id} {...item.link} />
            ))}
          </Column>
        )}
      </div>

      <div className="border-t border-white/15">
        <div className="container flex flex-wrap items-center justify-between gap-4 py-5">
          <p className="text-sm text-white/60">
            © {toPersianDigits(year)} {site.name}
          </p>
          <Suspense fallback={null}>
            <ThemeSelector />
          </Suspense>
        </div>
      </div>
    </footer>
  )
}
