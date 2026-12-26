import { Router } from 'express'
import { z } from 'zod'
import { Settings } from '../models/Settings.js'
import { requireAdmin } from '../middleware/auth.js'

export const settingsRouter = Router()

const settingsInput = z
  .object({
    siteName: z.string(),
    siteTagline: z.string(),
    logoText: z.string(),
    primaryColor: z.string(),
    currency: z.literal('EGP'),
    shippingFee: z.number().min(0, 'سعر الشحن مينفعش يكون بالسالب.'),
    freeShippingThreshold: z.number().min(0, 'حد الشحن المجاني مينفعش يكون بالسالب.'),
    deliveryTime: z.string(),
    returnPolicy: z.string(),
    socialLinks: z.object({
      facebook: z.string().optional(),
      instagram: z.string().optional(),
      tiktok: z.string().optional(),
      youtube: z.string().optional(),
    }),
    contactEmail: z.string(),
    contactPhone: z.string(),
  })
  .partial()

settingsRouter.get('/', async (_req, res) => {
  const settings = (await Settings.findById('site')) ?? (await Settings.create({ _id: 'site' }))
  res.json(settings)
})

settingsRouter.put('/', requireAdmin, async (req, res) => {
  const data = settingsInput.parse(req.body)
  const settings = await Settings.findByIdAndUpdate('site', { $set: data }, { upsert: true, new: true, runValidators: true })
  res.json(settings)
})
