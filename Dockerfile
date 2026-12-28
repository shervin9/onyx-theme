# syntax=docker/dockerfile:1
# همان چیزی که GitHub Actions می‌سازد و سرور فروشگاه از ghcr برمی‌دارد.
FROM node:24-slim AS builder
WORKDIR /repo
RUN npm i -g pnpm@11.29.1 >/dev/null
COPY . .
RUN pnpm install --frozen-lockfile
# نام، رنگ و نشانی فروشگاه هنگام اجرا خوانده می‌شود؛ نشانی engine داخلی و ثابت است
ENV ONYX_API_URL=http://engine:3000 NEXT_PUBLIC_SERVER_URL= NEXT_TELEMETRY_DISABLED=1 ONYX_BUILD=1
RUN NODE_OPTIONS="--no-deprecation --max-old-space-size=6000" pnpm exec next build

FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
RUN groupadd -g 1001 app && useradd -u 1001 -g app -M app
COPY --from=builder --chown=app:app /repo/.next/standalone ./
COPY --from=builder /repo/public ./public
COPY --from=builder --chown=app:app /repo/.next/static ./.next/static
USER app
EXPOSE 3000
CMD ["node", "server.js"]
