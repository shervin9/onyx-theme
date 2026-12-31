import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'

import { AdminBar } from '@/components/AdminBar'
import { BottomNav } from '@/components/BottomNav'
import { Footer } from '@/components/Footer'
import { FooterGate } from '@/components/Footer/Gate'
import { Header } from '@/components/Header'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { TagManager } from '@/components/TagManager'
import { Providers } from '@/providers'
import { InitTheme } from '@/providers/Theme/InitTheme'
import { getSeoSettings } from '@/lib/seo'
import { siteConfig } from '@/site.config'
import { getSite } from '@/lib/site'
import { SiteProvider } from '@/providers/Site'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { brandCss, getServerSideURL } from '@onyx/core/shared'
import React from 'react'
import './globals.css'

export const generateMetadata = async (): Promise<Metadata> => {
  const [{ bingVerification, googleVerification }, { enamadVerification }, site] = await Promise.all([
    getSeoSettings(),
    getCachedGlobal('shop-settings')(),
    getSite(),
  ])
  return {
    metadataBase: new URL(getServerSideURL()),
    applicationName: site.name,
    description: site.description,
    icons: { apple: site.assets.appIcon1024, icon: site.assets.icon192 },
    openGraph: mergeOpenGraph(site),
    robots: { follow: true, index: true },
    title: {
      default: site.title,
      template: `%s | ${site.name}`,
    },
    verification: {
      google: googleVerification || undefined,
      other: {
        ...(bingVerification && { 'msvalidate.01': bingVerification }),
        ...(enamadVerification && { enamad: enamadVerification }),
      },
    },
  }
}

export const viewport: Viewport = {
  themeColor: '#ffffff',
  viewportFit: 'cover',
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const [{ googleTagManager }, site] = await Promise.all([getSeoSettings(), getSite()])

  return (
    <html dir={siteConfig.locale.dir} lang={siteConfig.locale.lang} suppressHydrationWarning>
      <head>
        <InitTheme />
        {/* رنگ انتخابی مدیر؛ بدون آن پالت theme.css می‌ماند */}
        {site.brandColor && (
          <style dangerouslySetInnerHTML={{ __html: brandCss(site.brandColor) }} />
        )}
      </head>
      <body>
        <SiteProvider site={site}>
          <Providers>
            <AdminBar />
            <LivePreviewListener />

            <Header />
            <main className="flex-1">{children}</main>
            <FooterGate>
              <Footer />
            </FooterGate>
            <BottomNav />
          </Providers>
        </SiteProvider>
        <TagManager id={googleTagManager} />
      </body>
    </html>
  )
}
