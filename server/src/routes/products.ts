import { Router } from 'express'
import { z } from 'zod'
import { Product, PRODUCT_BADGES, PRODUCT_STATUSES, RECOMMENDED_FOR } from '../models/Product.js'
import { Category } from '../models/Category.js'
import { onlySent, slugify } from '../models/common.js'
import { requireAdmin } from '../middleware/auth.js'

export const productsRouter = Router()

const urlOrEmpty = z.union([z.string().trim().url('رابط غير صحيح'), z.literal('')])

const productInput = z.object({
  name: z.string().trim().min(1, 'اسم المنتج مطلوب'),
  slug: z.string().trim().optional(),
  categoryId: z.string().min(1, 'القسم مطلوب'),
  image: urlOrEmpty.default(''),
  gallery: z.array(z.string().trim().url()).default([]),
  shortDescription: z.string().default(''),
  description: z.string().default(''),
  price: z.coerce.number().min(0),
  oldPrice: z.coerce.number().min(0).nullish(),
  stock: z.number().int('الكمية لازم تكون رقم صحيح.').min(0, 'الكمية مينفعش تكون بالسالب.').nullish(),
  status: z.enum(PRODUCT_STATUSES).default('published'),
  currency: z.literal('EGP').default('EGP'),
  specifications: z.array(z.object({ label: z.string().min(1), value: z.string().min(1) })).default([]),
  pros: z.array(z.string()).default([]),
  cons: z.array(z.string()).default([]),
  badge: z.enum(PRODUCT_BADGES).nullish(),
  featured: z.boolean().default(false),
  recommendedFor: z.array(z.enum(RECOMMENDED_FOR)).default([]),
  tags: z.array(z.string()).default([]),
})

export function escapeRegex(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

async function uniqueSlug(base: string, excludeId?: string) {
  let slug = slugify(base)
  let n = 2
  while (await Product.exists({ slug, ...(excludeId ? { _id: { $ne: excludeId } } : {}) })) {
    slug = `${slugify(base)}-${n++}`
  }
  return slug
}

async function assertCategory(categoryId: string) {
  if (!(await Category.exists({ _id: categoryId }))) {
    throw Object.assign(new Error('القسم المختار مش موجود.'), { status: 400 })
  }
}

// قيم null معناها "امسح الحقل" (زي السعر القديم أو الشارة)
function toUpdate(data: Record<string, unknown>) {
  const $set: Record<string, unknown> = {}
  const $unset: Record<string, 1> = {}
  for (const [k, v] of Object.entries(data)) {
    if (v === null) $unset[k] = 1
    else if (v !== undefined) $set[k] = v
  }
  return { $set, $unset }
}

// فلتر المنتجات المنشورة فقط للجمهور العام (يشمل المنتجات القديمة قبل إضافة حقل status)
export const PUBLIC_PRODUCT_FILTER = { $or: [{ status: 'published' }, { status: { $exists: false } }] }

// GET /api/products?category=<id|slug>&featured=true&recommendedFor=gaming&q=كيبورد&sort=newest
productsRouter.get('/', async (req, res) => {
  const { category, featured, recommendedFor, q, sort, limit } = req.query as Record<string, string | undefined>
  const conditions: Record<string, unknown>[] = [PUBLIC_PRODUCT_FILTER]

  if (category) {
    const cat = await Category.findOne({ $or: [{ _id: category }, { slug: category }] }).lean()
    if (!cat) return res.json([])
    conditions.push({ categoryId: cat._id })
  }
  if (featured === 'true') conditions.push({ featured: true })
  if (recommendedFor) conditions.push({ recommendedFor })
  if (q?.trim()) {
    const rx = new RegExp(escapeRegex(q.trim()), 'i')
    conditions.push({ $or: [{ name: rx }, { shortDescription: rx }, { tags: rx }] })
  }

  const filter = conditions.length === 1 ? conditions[0] : { $and: conditions }

  const sortBy: Record<string, 1 | -1> =
    sort === 'price-asc' ? { price: 1 } : sort === 'price-desc' ? { price: -1 } : sort === 'newest' ? { createdAt: -1 } : { createdAt: 1 }

  let query = Product.find(filter).sort(sortBy)
  const n = Number(limit)
  if (n > 0) query = query.limit(Math.min(n, 200))
  const products = await query
  res.json(products)
})

// كل المنتجات للوحة التحكم، ومعاها المسودات
productsRouter.get('/admin/all', requireAdmin, async (_req, res) => {
  res.json(await Product.find().sort({ createdAt: 1 }))
})

productsRouter.get('/admin/:id', requireAdmin, async (req, res) => {
  const product = await Product.findById(req.params.id)
  if (!product) return res.status(404).json({ error: 'المنتج مش موجود.' })
  res.json(product)
})

productsRouter.get('/:idOrSlug', async (req, res) => {
  const { idOrSlug } = req.params
  const product = await Product.findOne({
    $and: [{ $or: [{ _id: idOrSlug }, { slug: idOrSlug }] }, PUBLIC_PRODUCT_FILTER],
  })
  if (!product) return res.status(404).json({ error: 'المنتج مش موجود.' })
  res.json(product)
})

productsRouter.post('/', requireAdmin, async (req, res) => {
  const data = productInput.parse(req.body)
  await assertCategory(data.categoryId)
  const slug = await uniqueSlug(data.slug || data.name)
  const { $set } = toUpdate({ ...data, slug })
  const product = await Product.create($set)
  res.status(201).json(product)
})

productsRouter.put('/:id', requireAdmin, async (req, res) => {
  const data = onlySent(productInput.partial().parse(req.body), req.body)
  if (data.categoryId) await assertCategory(data.categoryId)
  if (data.slug !== undefined || data.name !== undefined) {
    const current = await Product.findById(req.params.id).lean()
    if (!current) return res.status(404).json({ error: 'المنتج مش موجود.' })
    const wanted = data.slug || String(current.slug) || data.name || String(current.name)
    data.slug = wanted === String(current.slug) ? String(current.slug) : await uniqueSlug(wanted, String(req.params.id))
  }
  const product = await Product.findByIdAndUpdate(req.params.id, toUpdate(data), { new: true, runValidators: true })
  if (!product) return res.status(404).json({ error: 'المنتج مش موجود.' })
  res.json(product)
})

productsRouter.delete('/:id', requireAdmin, async (req, res) => {
  const result = await Product.findByIdAndDelete(req.params.id)
  if (!result) return res.status(404).json({ error: 'المنتج مش موجود.' })
  res.status(204).end()
})
