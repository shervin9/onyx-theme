/** شناسهٔ یک فیلد رابطه، چه populate شده باشد (شیء) چه نه (عدد/رشته) */
export function relationId<T extends number | string>(value: T | { id: T }): T
export function relationId<T extends number | string = number>(value: unknown): T | undefined
export function relationId<T extends number | string = number>(value: unknown): T | undefined {
  if (value && typeof value === 'object' && 'id' in value) return (value as { id: T }).id
  return typeof value === 'number' || typeof value === 'string' ? (value as T) : undefined
}
