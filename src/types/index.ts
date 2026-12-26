// أنواع البيانات الأساسية للمنصة — Setuply

export interface ProductSpecification {
  label: string
  value: string
}

export type ProductBadge =
  | 'اختيارنا'
  | 'الأفضل للجيمنج'
  | 'اقتصادي'
  | 'مناسب للطلاب'
  | 'Premium'
  | 'الأفضل للشغل'

export type RecommendedFor =
  | 'gaming'
  | 'students'
  | 'work'
  | 'budget'
  | 'wireless'
  | 'premium'

export type ProductStatus = 'published' | 'draft'

export interface Product {
  id: string
  name: string
  slug: string
  categoryId: string
  image: string
  gallery: string[]
  shortDescription: string
  description: string
  price: number
  oldPrice?: number
  currency: 'EGP'
  // null أو مش موجود = المخزون مش محسوب، 0 = خلص
  stock?: number | null
  specifications: ProductSpecification[]
  pros: string[]
  cons: string[]
  badge?: ProductBadge
  featured: boolean
  recommendedFor: RecommendedFor[]
  tags: string[]
  status?: ProductStatus
  createdAt: string
  updatedAt: string
}

export type OrderStatus = 'new' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled'

export interface OrderItem {
  productId: string
  name: string
  image: string
  price: number
  quantity: number
}

// الطلب زي ما العميل بيشوفه
export interface Order {
  orderNumber: string
  status: OrderStatus
  items: OrderItem[]
  subtotal: number
  shippingFee: number
  total: number
  currency: 'EGP'
  paymentMethod: 'cod'
  createdAt: string
}

// الطلب في لوحة التحكم، ومعاه بيانات العميل
export interface AdminOrder extends Order {
  id: string
  customer: { name: string; phone: string; email: string }
  shippingAddress: { governorate: string; city: string; address: string }
  notes: string
  updatedAt: string
}

export interface OrderStats {
  totalOrders: number
  newOrders: number
  deliveredRevenue: number
}

export interface Category {
  id: string
  name: string
  slug: string
  description: string
  icon: string
  active: boolean
  createdAt: string
  updatedAt: string
}

export interface SiteSettings {
  siteName: string
  siteTagline: string
  logoText: string
  primaryColor: string
  currency: 'EGP'
  shippingFee: number
  // 0 = مفيش شحن مجاني
  freeShippingThreshold: number
  deliveryTime: string
  returnPolicy: string
  socialLinks: {
    facebook?: string
    instagram?: string
    tiktok?: string
    youtube?: string
  }
  contactEmail: string
  contactPhone: string
}

export interface RecommendationCollection {
  id: string
  key: RecommendedFor
  title: string
  description: string
}
