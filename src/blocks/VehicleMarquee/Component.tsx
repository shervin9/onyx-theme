import type { VehicleMarqueeBlock as Props } from '@/payload-types'

import { Icon } from '@/components/icons/Icon'
import { SectionHeading } from '@/components/SectionHeading'
import { getVehicleCatalog } from '@/lib/vehicles'
import Link from 'next/link'
import React from 'react'

/** نوار متحرک مدل‌های خودرو (مثل نوار برندهای ایران‌اسپورتر)؛ با هاور یا لمس متوقف می‌شود. */
export const VehicleMarqueeBlock: React.FC<Props> = async ({ kicker, title }) => {
  const { vehicles } = await getVehicleCatalog()
  if (!vehicles.length) return null

  const item = (v: (typeof vehicles)[number], hidden = false) => (
    <li aria-hidden={hidden || undefined} className="shrink-0" key={`${v.id}-${hidden}`}>
      <Link
        className="flex items-center gap-2 rounded-2xl bg-card px-4 py-3 text-sm font-bold ring-1 ring-border transition-colors hover:text-brand-text hover:ring-brand"
        href={`/shop?car=${encodeURIComponent(v.slug)}`}
        tabIndex={hidden ? -1 : undefined}
      >
        <Icon className="text-brand-text" name="car" size={22} />
        {v.title}
      </Link>
    </li>
  )

  return (
    <section className="section-gap">
      <div className="container">
        <SectionHeading href="/categories" kicker={kicker ?? undefined} title={title ?? 'خودروها'} />
      </div>
      <div className="group relative overflow-hidden [mask-image:linear-gradient(to_left,transparent,black_6%,black_94%,transparent)]">
        <ul className="flex w-max gap-3 py-1 animate-[marquee_60s_linear_infinite] group-hover:[animation-play-state:paused] motion-reduce:animate-none">
          {vehicles.map((v) => item(v))}
          {vehicles.map((v) => item(v, true))}
        </ul>
      </div>
    </section>
  )
}
