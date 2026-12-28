/** خطای API با کد وضعیت و بدنهٔ پاسخ (برای فیلدهایی مثل retryAfter) */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly data: Record<string, unknown>,
  ) {
    super(message)
  }
}

/**
 * درخواست مرورگر به API همین سایت با کوکی نشست؛ خطا با پیام فارسی سرور (یا پیام عمومی) به‌صورت ApiError پرتاب می‌شود.
 * همهٔ fetchهای سمت کلاینت به /api از این استفاده کنند.
 */
export const apiFetch = async <T = unknown>(
  path: string,
  {
    body,
    headers,
    method = body === undefined ? 'GET' : 'POST',
    signal,
  }: {
    body?: unknown
    headers?: Record<string, string>
    method?: 'DELETE' | 'GET' | 'PATCH' | 'POST'
    signal?: AbortSignal
  } = {},
): Promise<T> => {
  let res: Response
  try {
    res = await fetch(path, {
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: 'include',
      headers: body === undefined ? headers : { 'Content-Type': 'application/json', ...headers },
      method,
      signal,
    })
  } catch (err) {
    // لغو عمدی (AbortController) خطای شبکه نیست؛ همان را بالا می‌دهیم تا فراخوان نادیده‌اش بگیرد
    if (err instanceof DOMException && err.name === 'AbortError') throw err
    throw new ApiError('ارتباط با سرور برقرار نشد. دوباره تلاش کنید.', 0, {})
  }
  const json = (await res.json().catch(() => ({}))) as {
    error?: string
    errors?: { data?: { errors?: { message?: string }[] }; message?: string }[]
  } & T
  if (!res.ok) {
    const first = json.errors?.[0]
    throw new ApiError(
      json.error ||
        first?.data?.errors?.[0]?.message ||
        first?.message ||
        'خطایی رخ داد. دوباره تلاش کنید.',
      res.status,
      json as Record<string, unknown>,
    )
  }
  return json
}
