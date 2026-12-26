import type { SiteSettings } from '@/types'

// DEMO DATA — إعدادات افتراضية للموقع قابلة للتعديل من لوحة التحكم
export const defaultSettings: SiteSettings = {
  siteName: 'Setuply',
  siteTagline: 'اختار. اطلب. يوصلك لحد البيت.',
  logoText: 'Setuply',
  primaryColor: '#2563eb',
  currency: 'EGP',
  shippingFee: 60,
  freeShippingThreshold: 0,
  deliveryTime: '2 - 5 أيام عمل',
  returnPolicy:
    'تقدر ترجع المنتج أو تستبدله خلال 14 يوم من الاستلام، بشرط يكون بحالته الأصلية وبالتغليف والفاتورة.',
  // فاضية لحد ما تحط صفحاتك من لوحة التحكم، والأيقونات بتظهر لوحدها
  socialLinks: {},
  contactEmail: 'hello@setuply.example',
  contactPhone: '',
}
