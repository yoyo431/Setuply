import { Schema, model } from 'mongoose'

// مستند واحد بس بالـ _id = 'site'
const settingsSchema = new Schema(
  {
    _id: { type: String, default: 'site' },
    siteName: { type: String, default: 'Setuply' },
    siteTagline: { type: String, default: '' },
    logoText: { type: String, default: 'Setuply' },
    primaryColor: { type: String, default: '#2563eb' },
    currency: { type: String, enum: ['EGP'], default: 'EGP' },
    shippingFee: { type: Number, min: 0, default: 60 },
    freeShippingThreshold: { type: Number, min: 0, default: 0 },
    deliveryTime: { type: String, default: '2 - 5 أيام عمل' },
    returnPolicy: { type: String, default: 'تقدر ترجع المنتج أو تستبدله خلال 14 يوم من الاستلام، بشرط يكون بحالته الأصلية وبالتغليف والفاتورة.' },
    socialLinks: {
      facebook: String,
      instagram: String,
      tiktok: String,
      youtube: String,
    },
    contactEmail: { type: String, default: '' },
    contactPhone: { type: String, default: '' },
  },
  {
    versionKey: false,
    timestamps: true,
    toJSON: {
      transform(_doc, ret: Record<string, unknown>) {
        delete ret._id
        delete ret.createdAt
        delete ret.updatedAt
        return ret
      },
    },
  },
)

export const Settings = model('Settings', settingsSchema)
