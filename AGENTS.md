# راهنمای ایجنت: ظاهر یک فروشگاه Onyx

این مخزن فقط ظاهر (Next.js) یک فروشگاه فارسی است. محصول، قیمت، سبد، پرداخت و پنل روی سرور فروشگاه‌اند و از API می‌آیند. کسی که با تو کار می‌کند شاید برنامه‌نویس نباشد: ساده و فارسی جواب بده.

## پیش از هر تغییر
1. نشانی فروشگاه در `ONYX_API_URL` فایل `.env` است. اگر `.env` نیست، از روی `.env.example` بساز و نشانی را بپرس.
2. با MCP «onyx-store» فروشگاه واقعی را ببین: `store_info`، `list_categories` و `get_page` (صفحهٔ اول: `home`). مرجع API در `api_reference` است.
3. اگر سایت روی `http://localhost:3002` بالا نیست، `pnpm install` و `pnpm dev`.

## کجا چه چیزی است
| چه چیزی | کجا |
|---|---|
| رنگ‌ها و گردی گوشه‌ها | `src/theme/theme.css` |
| صفحه‌ها | `src/app/(app)` |
| سربرگ، فوتر، کارت محصول | `src/components` |
| بلوک‌های صفحه‌ساز | `src/blocks` |

نام، شعار، لوگو، رنگ اصلی، منوها، بنرها و متن صفحه‌ها از پنل می‌آیند. اگر خواسته با پنل حل می‌شود، همان را بگو و کد ننویس.

## قواعد
- فارسی و راست‌به‌چپ؛ کلاس‌های منطقی (`ms-`، `pe-`، `start`) نه چپ و راست. اول موبایل (۳۹۰) و بعد دسکتاپ (۱۴۴۰) را ببین.
- رنگ فقط از توکن‌ها (`bg-brand`، `text-muted-foreground`)، نه کد رنگ در کامپوننت.
- قیمت، تخفیف، موجودی و هزینهٔ ارسال را از API نشان بده و در ظاهر حساب نکن.
- منطق سبد، پرداخت و ورود (`src/components/checkout`، `src/providers`، `src/lib`) و پوشهٔ `packages/` را عوض نکن؛ ظاهرشان آزاد است.
- نشانی‌ها (`/products/…`، `/category/…`، `/orders/…`، `/checkout`) را عوض نکن؛ پنل، پیامک‌ها و درگاه همین‌ها را می‌سازند.
- سفارشی که در `localhost` ثبت شود واقعی است. برای امتحان سفارش نهایی ثبت نکن.
- رمز و توکن را در کد یا git نگذار.

## پایان کار
`pnpm typecheck` و `pnpm lint` و `pnpm build` را اجرا کن. فقط وقتی کاربر خواست commit و push کن. بعد بگو: چند دقیقه دیگر نسخه در پنل، «انتشار سایت»، می‌آید و با دکمهٔ «انتشار» روی سایت می‌رود؛ برگشت هم همان‌جاست.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
