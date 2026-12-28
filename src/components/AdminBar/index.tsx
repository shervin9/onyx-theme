'use client'

import type { PayloadAdminBarProps } from '@payloadcms/admin-bar'

import { cn } from '@/utilities/cn'
import { useSelectedLayoutSegments } from 'next/navigation'
import { PayloadAdminBar } from '@payloadcms/admin-bar'
import React, { useState } from 'react'
import { getClientSideURL } from '@onyx/core/shared'
import type { User } from '@/payload-types'

/** برچسب کالکشنِ صفحهٔ فعلی برای دکمه‌های «ویرایش/ساخت» نوار مدیر، بر اساس اولین بخش مسیر */
const labelsByRoute: Record<string, { plural: string; singular: string }> = {
  campaign: { plural: 'کمپین‌ها', singular: 'کمپین' },
  products: { plural: 'محصولات', singular: 'محصول' },
}
const pageLabels = { plural: 'صفحات', singular: 'صفحه' }

const Title: React.FC = () => <span>پنل مدیریت</span>

export const AdminBar: React.FC<{
  adminBarProps?: PayloadAdminBarProps
}> = (props) => {
  const { adminBarProps } = props || {}
  const segments = useSelectedLayoutSegments()
  const [show, setShow] = useState(false)
  const collectionLabels = labelsByRoute[segments?.[0] ?? ''] ?? pageLabels

  const onAuthChange = React.useCallback<NonNullable<PayloadAdminBarProps['onAuthChange']>>(
    (user) => {
      setShow(Boolean((user as User | null)?.roles?.includes('admin')))
    },
    [],
  )

  return (
    <div
      className={cn('py-2 bg-black text-white', {
        block: show,
        hidden: !show,
      })}
    >
      <div className="container">
        <PayloadAdminBar
          {...adminBarProps}
          className="py-2 text-white"
          classNames={{
            controls: 'font-medium text-white',
            logo: 'text-white',
            user: 'text-white',
          }}
          cmsURL={getClientSideURL()}
          collectionLabels={collectionLabels}
          logo={<Title />}
          onAuthChange={onAuthChange}
          style={{
            backgroundColor: 'transparent',
            padding: 0,
            position: 'relative',
            zIndex: 'unset',
          }}
        />
      </div>
    </div>
  )
}
