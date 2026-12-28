/**
 * تصویر آمادهٔ بنرهایی که عکس ندارند. `poster` در public/banners/objects و `lottie` در public/lottie است.
 * کلیدها با گزینه‌های «صحنه» در پنل (apps/engine/src/blocks/scenes.ts) یکی‌اند.
 */
export type Scene = { loop?: boolean; lottie?: string; poster: string }

export const heroScenes: Record<string, Scene> = {
  car: { lottie: '/lottie/car.json', poster: 'car-poster' },
  security: { loop: false, lottie: '/lottie/shield-lock.json', poster: 'shield-lock-poster' },
  lighting: { lottie: '/lottie/bulb.json', poster: 'bulb-poster' },
  winter: { lottie: '/lottie/snowflake.json', poster: 'snowflake-poster' },
}

export const promoScenes: Record<string, Scene> = {
  multimedia: { poster: 'speaker-poster' },
  care: { poster: 'car-wash-poster' },
  winter: { poster: 'snowflake-poster' },
}
