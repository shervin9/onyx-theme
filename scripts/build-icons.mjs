/**
 * فقط آیکون‌های استفاده‌شده از @kashi-ui/icons را در یک فایل کوچک می‌سازد
 * (بستهٔ کامل ~۱٫۸ مگابایت است و برای موبایل سنگین).
 * پس از افزودن آیکون جدید به ICONS:  pnpm icons
 */
import { iconSvg } from '@kashi-ui/icons'
import { writeFileSync } from 'node:fs'

const ICONS = [
  // رابط کاربری
  'home', 'grid', 'search', 'cart', 'user', 'user-circle', 'menu', 'close', 'plus', 'minus', 'trash',
  'chevron-left', 'chevron-right', 'chevron-down', 'arrow-left', 'arrow-right', 'filter', 'sort',
  'heart', 'share', 'star', 'check', 'success', 'error', 'info', 'map-pin', 'phone', 'logout', 'receipt',
  'credit-card', 'wallet', 'lock', 'sun', 'moon', 'edit', 'eye', 'bell', 'sparkles', 'flame', 'percent',
  'discount', 'gift', 'clock', 'timer', 'shopping-bag', 'store', 'package', 'refund', 'headset',
  // خودرو و دسته‌ها
  'car', 'car-seat', 'speaker', 'camera', 'headlight', 'lightbulb', 'shield-star', 'spray-bottle',
  'toolbox', 'wrench', 'steering-wheel', 'tire', 'car-battery', 'motor-oil', 'wiper', 'car-engine',
  'car-key', 'fuel', 'dashboard-gauge', 'road', 'parking',
  // طبیعت‌گردی و دسته‌های دادهٔ نمونه
  'tent', 'backpack', 'mountain', 'compass', 'flashlight', 'boot', 'hiking', 'campfire', 'kettle',
  'sleeping-bag', 'jacket', 'hat', 'sunglasses', 'binoculars', 'route', 'socks', 'first-aid', 'rope',
  'knife', 'bottle', 'tree', 'map', 'chair',
  // اعتماد
  'truck', 'return-guarantee', 'verified', 'award', 'shield', 'medal',
  // کمپین‌های فصلی
  'snowflake', 'leaf', 'copy', 'calendar', 'ticket',
]

const VARIANTS = ['light', 'bold', 'bulk', 'two-tone']

const inner = (svg) => svg.slice(svg.indexOf('>') + 1, svg.lastIndexOf('</svg>'))

const entries = []
for (const name of ICONS) {
  for (const variant of VARIANTS) {
    entries.push(`  '${name}:${variant}': ${JSON.stringify(inner(iconSvg(name, { variant })))},`)
  }
}

writeFileSync(
  'src/components/icons/kashi.generated.ts',
  `// خودکار ساخته شده با scripts/build-icons.mjs — دستی ویرایش نکنید\n` +
    `export const iconNames = ${JSON.stringify(ICONS)} as const\n` +
    `export type AppIconName = (typeof iconNames)[number]\n` +
    `export const iconBodies: Record<string, string> = {\n${entries.join('\n')}\n}\n`,
)
console.log(`${ICONS.length} icons × ${VARIANTS.length} variants`)
