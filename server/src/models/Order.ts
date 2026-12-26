import { Schema, model } from 'mongoose'
import { baseOptions, newId } from './common.js'

export const ORDER_STATUSES = ['new', 'confirmed', 'shipped', 'delivered', 'cancelled'] as const
export type OrderStatus = (typeof ORDER_STATUSES)[number]

export interface OrderItemSubdoc {
  productId: string
  name: string
  image: string
  price: number
  quantity: number
  // المنتج كان ليه مخزون محسوب وقت الطلب؟ (عشان نرجّع الكمية صح لو الطلب اتلغى)
  stockTracked: boolean
}

export interface OrderDoc {
  _id: string
  orderNumber: string
  customer: { name: string; phone: string; email: string }
  shippingAddress: { governorate: string; city: string; address: string }
  notes: string
  items: OrderItemSubdoc[]
  subtotal: number
  shippingFee: number
  total: number
  currency: 'EGP'
  paymentMethod: 'cod'
  status: OrderStatus
  createdAt?: Date
  updatedAt?: Date
}

const itemSchema = new Schema<OrderItemSubdoc>(
  {
    productId: { type: String, required: true },
    name: { type: String, required: true },
    image: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    stockTracked: { type: Boolean, default: false },
  },
  { _id: false },
)

// بنحفظ اسم وسعر المنتج جوه الطلب نفسه، عشان الطلب القديم ميتغيرش لو المنتج اتعدل أو اتحذف
const orderSchema = new Schema<OrderDoc>(
  {
    _id: { type: String, default: newId('ord') },
    orderNumber: { type: String, required: true, unique: true },
    customer: {
      name: { type: String, required: true },
      phone: { type: String, required: true },
      email: { type: String, default: '' },
    },
    shippingAddress: {
      governorate: { type: String, required: true },
      city: { type: String, required: true },
      address: { type: String, required: true },
    },
    notes: { type: String, default: '' },
    items: { type: [itemSchema], required: true },
    subtotal: { type: Number, required: true },
    shippingFee: { type: Number, required: true },
    total: { type: Number, required: true },
    currency: { type: String, enum: ['EGP'], default: 'EGP' },
    paymentMethod: { type: String, enum: ['cod'], default: 'cod' },
    status: { type: String, enum: ORDER_STATUSES, default: 'new', index: true },
  },
  baseOptions,
)

orderSchema.index({ createdAt: -1 })

export const Order = model<OrderDoc>('Order', orderSchema)
