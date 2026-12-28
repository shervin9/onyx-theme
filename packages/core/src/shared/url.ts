import { canUseDOM } from './canUseDOM'

/**
 * Next مقدار NEXT_PUBLIC_* را هنگام build در کد ثابت می‌کند. ایمیج engine یکی برای همهٔ فروشگاه‌هاست و هنگام build
 * دامنه ندارد؛ پس دامنه باید هنگام اجرا خوانده شود (کلید پویا ثابت نمی‌شود).
 */
const runtimeURL = (): string | undefined =>
  canUseDOM ? undefined : process.env[['NEXT_PUBLIC', 'SERVER_URL'].join('_')]

export const getServerSideURL = () => {
  let url = runtimeURL() || process.env.NEXT_PUBLIC_SERVER_URL

  if (!url && process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  }

  if (!url) {
    url = 'http://localhost:3000'
  }

  return url
}

export const getClientSideURL = () => {
  if (canUseDOM) {
    const protocol = window.location.protocol
    const domain = window.location.hostname
    const port = window.location.port

    return `${protocol}//${domain}${port ? `:${port}` : ''}`
  }

  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  }

  return process.env.NEXT_PUBLIC_SERVER_URL || ''
}
