import type { SiteSettings } from '@/types'

export const GOVERNORATES = [
  'القاهرة', 'الجيزة', 'الإسكندرية', 'القليوبية', 'الدقهلية', 'الشرقية', 'الغربية', 'المنوفية', 'البحيرة',
  'كفر الشيخ', 'دمياط', 'بورسعيد', 'الإسماعيلية', 'السويس', 'الفيوم', 'بني سويف', 'المنيا', 'أسيوط', 'سوهاج',
  'قنا', 'الأقصر', 'أسوان', 'البحر الأحمر', 'الوادي الجديد', 'مطروح', 'شمال سيناء', 'جنوب سيناء',
]

// للعرض بس. السيرفر بيحسب الشحن والإجمالي بنفسه (server/src/shipping.ts)
export function calculateShipping(
  subtotal: number,
  settings: Pick<SiteSettings, 'shippingFee' | 'freeShippingThreshold'>,
): number {
  if (settings.freeShippingThreshold > 0 && subtotal >= settings.freeShippingThreshold) return 0
  return settings.shippingFee
}

export function normalizePhone(value: string): string {
  return value
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[\s()-]/g, '')
    .replace(/^(\+?20|0020)(?=1)/, '0')
}

export function isValidPhone(value: string): boolean {
  return /^01[0125]\d{8}$/.test(normalizePhone(value))
}
