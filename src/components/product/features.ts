import type { Product } from '@/payload-types'

type LexNode = { type?: string; tag?: string; text?: string; children?: LexNode[] }

/** متن یک گره؛ ردیف‌های فهرست با «، » از هم جدا می‌شوند */
const textOf = (node: LexNode): string =>
  node.text ?? (node.children ?? []).map(textOf).join(node.type === 'list' ? '، ' : '')

/**
 * «ویژگی‌ها» را از معرفی محصول بیرون می‌کشد: اولین فهرست (ترجیحاً بعد از تیتری با واژهٔ «ویژگی»).
 * همان تیتر و فهرست از متن معرفی حذف می‌شوند تا دوبار نمایش داده نشوند.
 */
export const splitFeatures = (description: Product['description']) => {
  const children = (description?.root?.children ?? []) as LexNode[]
  let listAt = children.findIndex(
    (n, i) =>
      n.type === 'list' &&
      i > 0 &&
      children[i - 1]?.type === 'heading' &&
      /ویژگی/.test(textOf(children[i - 1]!)),
  )
  const headed = listAt !== -1
  if (!headed) listAt = children.findIndex((n) => n.type === 'list' && n.tag === 'ul')
  if (listAt === -1 || !description) return { description, features: [] as string[] }

  const features = (children[listAt]!.children ?? []).map((li) => textOf(li).trim()).filter(Boolean)
  const remove = new Set(headed ? [listAt - 1, listAt] : [listAt])
  const rest = children.filter((_, i) => !remove.has(i))
  return {
    description: rest.length
      ? ({ ...description, root: { ...description.root, children: rest } } as NonNullable<
          Product['description']
        >)
      : null,
    features,
  }
}

/** متن ساده برای توضیح متا / JSON-LD */
export const plainText = (description: Product['description'], max = 300) => {
  const text = ((description?.root?.children ?? []) as LexNode[])
    .map(textOf)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim()
  return text.length > max ? `${text.slice(0, max - 1)}…` : text
}
