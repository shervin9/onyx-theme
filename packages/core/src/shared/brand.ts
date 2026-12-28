/**
 * هویت قابل ویرایش فروشگاه (global «store-identity») روی هویت پیش‌فرض کد (site.config).
 * فقط تابع‌های خالص؛ engine و همهٔ فرانت‌ها از همین استفاده می‌کنند.
 */

export type BrandMedia = { height?: null | number; url: string; width?: null | number }

/** شکل global در پنل (رسانه‌ها با depth ۱) */
export type IdentityDoc = {
  brandColor?: null | string
  description?: null | string
  icon?: unknown
  logo?: unknown
  logoDark?: unknown
  name?: null | string
  shortName?: null | string
  tagline?: null | string
  updatedAt?: null | string
}

type BaseSite = {
  assets: Record<'appIcon' | 'appIcon1024' | 'icon192' | 'icon512' | 'ogImage', string>
  colors: { brand: string }
  description: string
  name: string
  shortName: string
  tagline: string
}

export type SiteIdentity = {
  assets: BaseSite['assets']
  /** رنگ انتخابی مدیر؛ null یعنی همان پالت theme.css */
  brandColor: null | string
  /** رنگ برند برای جاهای بیرون از CSS */
  color: string
  description: string
  /** مدیر آیکون خودش را گذاشته؛ جای نماد کد می‌نشیند */
  icon: boolean
  logo: BrandMedia | null
  logoDark: BrandMedia | null
  name: string
  shortName: string
  /** ممکن است خالی باشد؛ برای عنوان صفحه title را به کار ببرید */
  tagline: string
  /** «نام | شعار» */
  title: string
}

export const HEX_COLOR = /^#[0-9a-f]{6}$/i

const media = (value: unknown): BrandMedia | null => {
  const doc = value as (BrandMedia & { url?: null | string }) | null | undefined
  return doc && typeof doc === 'object' && doc.url
    ? { height: doc.height, url: doc.url, width: doc.width }
    : null
}

const text = (value: null | string | undefined, fallback: string) => value?.trim() || fallback

/** هویت نهایی: هر چه مدیر پر کرده، وگرنه پیش‌فرض کد */
export const resolveIdentity = (base: BaseSite, doc?: IdentityDoc | null): SiteIdentity => {
  const chosen = doc?.brandColor?.trim() ?? ''
  const brandColor =
    HEX_COLOR.test(chosen) && chosen.toLowerCase() !== base.colors.brand.toLowerCase()
      ? chosen
      : null
  const logo = media(doc?.logo)
  const custom = Boolean(brandColor || logo || doc?.icon)
  const name = text(doc?.name, base.name)
  // بعد از اولین ذخیره، خالی یعنی خالی؛ متن پیش‌فرض کد دیگر برنمی‌گردد
  const saved = Boolean(doc?.updatedAt)
  const tagline = saved ? (doc?.tagline?.trim() ?? '') : base.tagline
  // نشانی با هر ویرایش عوض می‌شود تا مرورگر آیکون قبلی را نگه ندارد
  const version = encodeURIComponent(doc?.updatedAt ?? '0')
  const file = (key: string) => `/api/onyx/brand/${key}?v=${version}`
  return {
    assets: custom
      ? {
          appIcon: file('icon-512'),
          appIcon1024: file('icon-1024'),
          icon192: file('icon-192'),
          icon512: file('icon-512'),
          ogImage: file('og'),
        }
      : base.assets,
    brandColor,
    color: brandColor ?? base.colors.brand,
    description: saved
      ? text(doc?.description, tagline ? `${name}؛ ${tagline}` : name)
      : base.description,
    icon: Boolean(doc?.icon),
    logo,
    logoDark: media(doc?.logoDark),
    name,
    // نام کوتاه جدا وارد نشده: اگر نام عوض شده همان نام، وگرنه نام کوتاه کد
    shortName: text(doc?.shortName, name === base.name ? base.shortName : name),
    tagline,
    title: tagline ? `${name} | ${tagline}` : name,
  }
}

// ——— پالت برند از یک رنگ ———

type Rgb = [number, number, number]

const toRgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as Rgb
const linear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const gamma = (c: number) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055)

const luminance = (hex: string) => {
  const [r, g, b] = toRgb(hex).map(linear) as Rgb
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** نسبت کنتراست متن سفید روی این رنگ (WCAG) */
export const contrastWithWhite = (hex: string) => 1.05 / (luminance(hex) + 0.05)

const toOklch = (hex: string) => {
  const [r, g, b] = toRgb(hex).map(linear) as Rgb
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return { C: Math.hypot(A, B), H: Math.atan2(B, A), L }
}

const oklchToLinear = (L: number, C: number, H: number): Rgb => {
  const a = C * Math.cos(H)
  const b = C * Math.sin(H)
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]
}

/** رنگ بیرون از sRGB با کم کردن خلوص (نه تغییر ته‌رنگ) به محدوده برمی‌گردد */
const toHex = (L: number, C: number, H: number) => {
  let chroma = C
  let rgb = oklchToLinear(L, chroma, H)
  while (chroma > 0.001 && rgb.some((c) => c < -0.001 || c > 1.001)) {
    chroma *= 0.95
    rgb = oklchToLinear(L, chroma, H)
  }
  return `#${rgb
    .map((c) =>
      Math.round(gamma(Math.min(1, Math.max(0, c))) * 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`
}

const MIN_CONTRAST = 4.5
/** تیره کردن تا متن سفید روی دکمه خوانا بماند */
const readable = (L: number, C: number, H: number) => {
  let lightness = L
  while (lightness > 0.1 && contrastWithWhite(toHex(lightness, C, H)) < MIN_CONTRAST)
    lightness -= 0.01
  return lightness
}

/**
 * پالت ۵۰ تا ۹۵۰ از رنگ برند. ۶۰۰ رنگ دکمه است: همان رنگ مدیر، یا کمی تیره‌تر اگر متن سفید رویش خوانا نباشد.
 */
export const brandPalette = (hex: string): Record<string, string> => {
  const { C, H, L } = toOklch(hex)
  const base = readable(L, C, H)
  // حالت تیره دکمه را با ۵۰۰ می‌سازد؛ رنگ خیلی تیره روی زمینهٔ تیره گم می‌شد
  const bright = readable(Math.max(base + 0.05, 0.42), C, H)
  const step = (l: number, chroma: number) => toHex(l, C * chroma, H)
  return {
    50: step(0.97, 0.15),
    100: step(0.945, 0.25),
    200: step(0.89, 0.45),
    300: step(0.8, 0.7),
    400: step(Math.max(0.68, bright), 0.9),
    500: step(bright, 1),
    600: base === L ? hex.toLowerCase() : step(base, 1),
    700: step(base * 0.88, 0.95),
    800: step(base * 0.76, 0.85),
    900: step(base * 0.64, 0.75),
    950: step(base * 0.5, 0.65),
  }
}

/** CSS جایگزین پالت برند theme.css؛ دو :root تا به ترتیب بارگذاری فایل‌ها وابسته نباشد */
export const brandCss = (hex: string) =>
  `:root:root{${Object.entries(brandPalette(hex))
    .map(([key, value]) => `--k-brand-${key}:${value}`)
    .join(';')}}`
