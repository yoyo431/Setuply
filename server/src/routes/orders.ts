import { randomInt } from 'node:crypto'
import { Router } from 'express'
import { z } from 'zod'
import { Order, ORDER_STATUSES, type OrderDoc, type OrderItemSubdoc } from '../models/Order.js'
import { Product } from '../models/Product.js'
import { Settings } from '../models/Settings.js'
import { requireAdmin } from '../middleware/auth.js'
import { createRateLimiter } from '../middleware/rateLimit.js'
import { calculateShipping, GOVERNORATES, normalizePhone } from '../shipping.js'
import { escapeRegex, PUBLIC_PRODUCT_FILTER } from './products.js'

export const ordersRouter = Router()

const PAGE_SIZE = 20

const phone = z
  .string({ error: 'رقم الموبايل مطلوب.' })
  .transform(normalizePhone)
  .pipe(z.string().regex(/^01[0125]\d{8}$/, 'رقم الموبايل غير صحيح. اكتبه كده: 01012345678'))

const orderInput = z.object({
  customer: z.object({
    name: z.string().trim().min(3, 'اكتب اسمك بالكامل.').max(100, 'الاسم طويل زيادة.'),
    phone,
    email: z.union([z.literal(''), z.email('صيغة البريد الإلكتروني غير صحيحة.')]).default(''),
  }),
  shippingAddress: z.object({
    governorate: z.enum(GOVERNORATES, 'اختار المحافظة.'),
    city: z.string().trim().min(2, 'اكتب المدينة أو المنطقة.').max(100, 'اسم المدينة طويل زيادة.'),
    address: z.string().trim().min(5, 'اكتب العنوان بالتفصيل.').max(500, 'العنوان طويل زيادة.'),
  }),
  notes: z.string().trim().max(500, 'الملاحظات طويلة زيادة.').default(''),
  items: z
    .array(z.object({ productId: z.string().min(1), quantity: z.number().int().min(1).max(99) }))
    .min(1, 'السلة فاضية.')
    .max(50, 'السلة فيها منتجات كتير زيادة.'),
  // الإجمالي اللي العميل شافه قبل ما يأكد، عشان ميتفاجئش بسعر مختلف
  expectedTotal: z.number(),
})

function fail(status: number, message: string): never {
  throw Object.assign(new Error(message), { status })
}

// رقم طلب قصير من غير حروف بتتلخبط (O/0 و I/1)
function newOrderNumber(): string {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
  return `ST-${Array.from({ length: 7 }, () => chars[randomInt(chars.length)]).join('')}`
}

async function restoreStock(items: Pick<OrderItemSubdoc, 'productId' | 'quantity' | 'stockTracked'>[]) {
  for (const item of items) {
    if (!item.stockTracked) continue
    await Product.updateOne({ _id: item.productId, stock: { $type: 'number' } }, { $inc: { stock: item.quantity } })
  }
}

// إنشاء طلب. الأسعار والشحن بيتحسبوا هنا من قاعدة البيانات، ومش بناخدهم من المتصفح
ordersRouter.post(
  '/',
  createRateLimiter({ windowMs: 10 * 60 * 1000, max: 15, message: 'طلبات كتير ورا بعض. استنى شوية وجرب تاني.' }),
  async (req, res) => {
    const data = orderInput.parse(req.body)

    const quantities = new Map<string, number>()
    for (const item of data.items) quantities.set(item.productId, (quantities.get(item.productId) ?? 0) + item.quantity)

    const products = await Product.find({ $and: [{ _id: { $in: [...quantities.keys()] } }, PUBLIC_PRODUCT_FILTER] })
    if (products.length !== quantities.size) fail(409, 'فيه منتج في السلة مبقاش متاح. راجع السلة وجرب تاني.')

    const items: OrderItemSubdoc[] = products.map((p) => ({
      productId: p._id,
      name: p.name,
      image: p.image || p.gallery[0] || '',
      price: p.price,
      quantity: quantities.get(p._id)!,
      stockTracked: typeof p.stock === 'number',
    }))

    const settings = (await Settings.findById('site')) ?? new Settings()
    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0)
    const shippingFee = calculateShipping(subtotal, settings)
    const total = subtotal + shippingFee
    if (Math.abs(total - data.expectedTotal) > 0.01) {
      fail(409, 'الأسعار أو الشحن اتغيروا من ساعة ما فتحت الصفحة. راجع الإجمالي الجديد وأكد تاني.')
    }

    // خصم المخزون بشرط إن الكمية لسه موجودة، عشان اتنين ميشتروش آخر قطعة في نفس اللحظة
    const reserved: OrderItemSubdoc[] = []
    try {
      for (const item of items) {
        if (!item.stockTracked) continue
        const result = await Product.updateOne(
          { _id: item.productId, stock: { $gte: item.quantity } },
          { $inc: { stock: -item.quantity } },
        )
        if (result.modifiedCount !== 1) fail(409, `الكمية المطلوبة من "${item.name}" مش متوفرة حاليًا.`)
        reserved.push(item)
      }

      const order = await Order.create({
        orderNumber: newOrderNumber(),
        customer: data.customer,
        shippingAddress: data.shippingAddress,
        notes: data.notes,
        items,
        subtotal,
        shippingFee,
        total,
      })
      res.status(201).json(publicOrder(order.toObject()))
    } catch (err) {
      await restoreStock(reserved)
      throw err
    }
  },
)

// اللي بيظهر للعميل في التأكيد والتتبع: من غير عنوان أو بيانات شخصية
function publicOrder(order: OrderDoc) {
  return {
    orderNumber: order.orderNumber,
    status: order.status,
    items: order.items.map(({ productId, name, image, price, quantity }) => ({ productId, name, image, price, quantity })),
    subtotal: order.subtotal,
    shippingFee: order.shippingFee,
    total: order.total,
    currency: order.currency,
    paymentMethod: order.paymentMethod,
    createdAt: order.createdAt,
  }
}

// تتبع الطلب: لازم رقم الطلب ورقم الموبايل مع بعض
ordersRouter.post(
  '/track',
  createRateLimiter({ windowMs: 10 * 60 * 1000, max: 30, message: 'محاولات كتير. استنى شوية وجرب تاني.' }),
  async (req, res) => {
    const data = z.object({ orderNumber: z.string().trim().min(1, 'رقم الطلب مطلوب.'), phone }).parse(req.body)
    const order = await Order.findOne({ orderNumber: data.orderNumber.toUpperCase(), 'customer.phone': data.phone }).lean<OrderDoc>()
    if (!order) return res.status(404).json({ error: 'ملقيناش طلب بالبيانات دي. راجع رقم الطلب ورقم الموبايل.' })
    res.json(publicOrder(order))
  },
)

// ===== الأدمن =====

ordersRouter.get('/stats', requireAdmin, async (_req, res) => {
  const rows = await Order.aggregate<{ _id: string; count: number; total: number }>([
    { $group: { _id: '$status', count: { $sum: 1 }, total: { $sum: '$total' } } },
  ])
  const byStatus = new Map(rows.map((r) => [r._id, r]))
  res.json({
    totalOrders: rows.reduce((sum, r) => sum + r.count, 0),
    newOrders: byStatus.get('new')?.count ?? 0,
    deliveredRevenue: byStatus.get('delivered')?.total ?? 0,
  })
})

// GET /api/orders?status=new&q=010&page=1
ordersRouter.get('/', requireAdmin, async (req, res) => {
  const query = z
    .object({
      status: z.enum(ORDER_STATUSES).optional(),
      q: z.string().trim().optional(),
      page: z.coerce.number().int().min(1).default(1),
    })
    .parse(req.query)
  const filter: Record<string, unknown> = {}
  if (query.status) filter.status = query.status
  if (query.q) {
    const rx = new RegExp(escapeRegex(query.q), 'i')
    filter.$or = [{ orderNumber: rx }, { 'customer.name': rx }, { 'customer.phone': rx }]
  }
  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip((query.page - 1) * PAGE_SIZE).limit(PAGE_SIZE),
    Order.countDocuments(filter),
  ])
  res.json({ orders, total, page: query.page, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) })
})

ordersRouter.get('/:id', requireAdmin, async (req, res) => {
  const order = await Order.findById(req.params.id)
  if (!order) return res.status(404).json({ error: 'الطلب مش موجود.' })
  res.json(order)
})

// تغيير الحالة. الإلغاء نهائي وبيرجّع الكميات للمخزون مرة واحدة بس
ordersRouter.patch('/:id/status', requireAdmin, async (req, res) => {
  const { status } = z.object({ status: z.enum(ORDER_STATUSES) }).parse(req.body)
  const order = await Order.findOneAndUpdate(
    { _id: req.params.id, status: { $ne: 'cancelled' } },
    { $set: { status } },
    { new: true },
  )
  if (!order) {
    const exists = await Order.exists({ _id: req.params.id })
    return res.status(exists ? 409 : 404).json({ error: exists ? 'الطلب ده ملغي ومينفعش حالته تتغير.' : 'الطلب مش موجود.' })
  }
  if (status === 'cancelled') await restoreStock(order.items)
  res.json(order)
})
