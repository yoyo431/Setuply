import { randomUUID } from 'node:crypto'

// كل المستندات ليها id نصي (عشان يفضل متوافق مع روابط الواجهة زي /product/p-kb-01)
export function newId(prefix: string) {
  return () => `${prefix}-${randomUUID().slice(0, 8)}`
}

// شكل الـ JSON اللي بيرجع للواجهة: id بدل _id، ومن غير __v
export const baseOptions = {
  timestamps: true,
  versionKey: false,
  toJSON: {
    transform(_doc: unknown, ret: Record<string, unknown>) {
      ret.id = ret._id
      delete ret._id
      return ret
    },
  },
} as const

export function slugify(text: string): string {
  const slug = text
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9؀-ۿ-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
  return slug || randomUUID().slice(0, 8)
}

// zod بيملا القيم الافتراضية حتى في التعديل الجزئي، فبنسيب بس الحقول اللي اتبعتت فعلًا
export function onlySent<T extends object>(parsed: T, body: unknown): T {
  const sent = new Set(Object.keys((body ?? {}) as object))
  return Object.fromEntries(Object.entries(parsed).filter(([key]) => sent.has(key))) as T
}
