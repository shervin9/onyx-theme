import type { Config } from '@/payload-types'

import { cached, onyx } from '@/lib/onyx'

type Global = keyof Config['globals']

/** خواندن global با کش؛ هر ویرایش در پنل تگ global_<slug> را منقضی می‌کند */
export const getCachedGlobal =
  <T extends Global>(slug: T, depth = 0) =>
  () =>
    onyx.data.findGlobal<Config['globals'][T]>(slug, { depth }, cached(`global_${slug}`))
