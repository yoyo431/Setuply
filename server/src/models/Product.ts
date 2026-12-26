import { Schema, model } from 'mongoose'
import { baseOptions, newId } from './common.js'

export const PRODUCT_BADGES = ['اختيارنا', 'الأفضل للجيمنج', 'اقتصادي', 'مناسب للطلاب', 'Premium', 'الأفضل للشغل'] as const
export const RECOMMENDED_FOR = ['gaming', 'students', 'work', 'budget', 'wireless', 'premium'] as const
export const PRODUCT_STATUSES = ['published', 'draft'] as const

export interface ProductSpecSubdoc {
  label: string
  value: string
}

export interface ProductDoc {
  _id: string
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
  // null = المخزون مش محسوب (متاح دايمًا)، 0 = خلص
  stock: number | null
  specifications: ProductSpecSubdoc[]
  pros: string[]
  cons: string[]
  badge?: (typeof PRODUCT_BADGES)[number]
  featured: boolean
  recommendedFor: (typeof RECOMMENDED_FOR)[number][]
  tags: string[]
  status: (typeof PRODUCT_STATUSES)[number]
  createdAt?: Date
  updatedAt?: Date
}

const specSchema = new Schema<ProductSpecSubdoc>(
  { label: { type: String, required: true }, value: { type: String, required: true } },
  { _id: false },
)

const productSchema = new Schema<ProductDoc>(
  {
    _id: { type: String, default: newId('p') },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    categoryId: { type: String, required: true, ref: 'Category', index: true },
    image: { type: String, default: '' },
    gallery: { type: [String], default: [] },
    shortDescription: { type: String, default: '' },
    description: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    oldPrice: { type: Number, min: 0 },
    currency: { type: String, enum: ['EGP'], default: 'EGP' },
    stock: { type: Number, min: 0, default: null },
    specifications: { type: [specSchema], default: [] },
    pros: { type: [String], default: [] },
    cons: { type: [String], default: [] },
    badge: { type: String, enum: PRODUCT_BADGES },
    featured: { type: Boolean, default: false, index: true },
    recommendedFor: { type: [String], enum: RECOMMENDED_FOR, default: [] },
    tags: { type: [String], default: [] },
    status: { type: String, enum: PRODUCT_STATUSES, default: 'published', index: true },
  },
  baseOptions,
)

export const Product = model<ProductDoc>('Product', productSchema)
