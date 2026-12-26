export const GOVERNORATES = [
  'القاهرة', 'الجيزة', 'الإسكندرية', 'القليوبية', 'الدقهلية', 'الشرقية', 'الغربية', 'المنوفية', 'البحيرة',
  'كفر الشيخ', 'دمياط', 'بورسعيد', 'الإسماعيلية', 'السويس', 'الفيوم', 'بني سويف', 'المنيا', 'أسيوط', 'سوهاج',
  'قنا', 'الأقصر', 'أسوان', 'البحر الأحمر', 'الوادي الجديد', 'مطروح', 'شمال سيناء', 'جنوب سيناء',
] as const

// الشحن سعر ثابت، ومجاني لو الطلب وصل للحد المحدد في الإعدادات (0 = مفيش شحن مجاني)
export function calculateShipping(subtotal: number, settings: { shippingFee: number; freeShippingThreshold: number }): number {
  if (settings.freeShippingThreshold > 0 && subtotal >= settings.freeShippingThreshold) return 0
  return settings.shippingFee
}

// يحوّل الأرقام العربية لإنجليزية ويشيل المسافات و+20 من رقم الموبايل
export function normalizePhone(value: string): string {
  return value
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[\s()-]/g, '')
    .replace(/^(\+?20|0020)(?=1)/, '0')
}
