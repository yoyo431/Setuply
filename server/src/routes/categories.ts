import { Router } from 'express'
import { z } from 'zod'
import { Category } from '../models/Category.js'
import { Product } from '../models/Product.js'
import { onlySent, slugify } from '../models/common.js'
import { requireAdmin } from '../middleware/auth.js'

export const categoriesRouter = Router()

const categoryInput = z.object({
  name: z.string().trim().min(1, 'اسم القسم مطلوب'),
  slug: z.string().trim().optional(),
  description: z.string().default(''),
  icon: z.string().default('Package'),
  active: z.boolean().default(true),
})

async function uniqueSlug(base: string, excludeId?: string) {
  let slug = slugify(base)
  let n = 2
  while (await Category.exists({ slug, ...(excludeId ? { _id: { $ne: excludeId } } : {}) })) {
    slug = `${slugify(base)}-${n++}`
  }
  return slug
}

// GET /api/categories?active=true&withCounts=true
categoriesRouter.get('/', async (req, res) => {
  const filter = req.query.active === 'true' ? { active: true } : {}
  const categories = await Category.find(filter).sort({ createdAt: 1 })
  if (req.query.withCounts !== 'true') return res.json(categories)

  const counts = await Product.aggregate<{ _id: string; count: number }>([
    { $match: { $or: [{ status: 'published' }, { status: { $exists: false } }] } },
    { $group: { _id: '$categoryId', count: { $sum: 1 } } },
  ])
  const byId = new Map(counts.map((c) => [c._id, c.count]))
  res.json(categories.map((c) => ({ ...c.toJSON(), productCount: byId.get(String(c._id)) ?? 0 })))
})

categoriesRouter.get('/:idOrSlug', async (req, res) => {
  const { idOrSlug } = req.params
  const category = await Category.findOne({ $or: [{ _id: idOrSlug }, { slug: idOrSlug }] })
  if (!category) return res.status(404).json({ error: 'القسم مش موجود.' })
  res.json(category)
})

categoriesRouter.post('/', requireAdmin, async (req, res) => {
  const data = categoryInput.parse(req.body)
  const slug = await uniqueSlug(data.slug || data.name)
  const category = await Category.create({ ...data, slug })
  res.status(201).json(category)
})

categoriesRouter.put('/:id', requireAdmin, async (req, res) => {
  const data = onlySent(categoryInput.partial().parse(req.body), req.body)
  if (data.slug !== undefined || data.name !== undefined) {
    const current = await Category.findById(req.params.id).lean()
    if (!current) return res.status(404).json({ error: 'القسم مش موجود.' })
    const wanted = data.slug || String(current.slug)
    data.slug = wanted === String(current.slug) ? String(current.slug) : await uniqueSlug(wanted, String(req.params.id))
  }
  const category = await Category.findByIdAndUpdate(req.params.id, { $set: data }, { new: true, runValidators: true })
  if (!category) return res.status(404).json({ error: 'القسم مش موجود.' })
  res.json(category)
})

categoriesRouter.delete('/:id', requireAdmin, async (req, res) => {
  const count = await Product.countDocuments({ categoryId: req.params.id })
  if (count > 0) {
    return res.status(409).json({ error: `القسم فيه ${count} منتج. انقلهم لقسم تاني أو احذفهم الأول.` })
  }
  const result = await Category.findByIdAndDelete(req.params.id)
  if (!result) return res.status(404).json({ error: 'القسم مش موجود.' })
  res.status(204).end()
})
