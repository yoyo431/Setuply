// اختبار رحلة الطلب على قاعدة بيانات اختبار منفصلة (بيمسحها قبل ما يبدأ)
// الاستخدام: TEST_MONGODB_URI="mongodb://localhost:27017/setuply-test" npm test
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import type { AddressInfo } from 'node:net'
import type { Server } from 'node:http'
import mongoose from 'mongoose'

const uri = process.env.TEST_MONGODB_URI
const options = { skip: uri ? false : 'TEST_MONGODB_URI مش موجود' }
process.env.MONGODB_URI = uri || 'mongodb://127.0.0.1:1/never-used'
process.env.JWT_SECRET = 'test-secret'

const { app } = await import('../src/app.js')
const { connectDB } = await import('../src/db.js')
const { signToken } = await import('../src/middleware/auth.js')
const { Admin } = await import('../src/models/Admin.js')
const { Category } = await import('../src/models/Category.js')
const { Order } = await import('../src/models/Order.js')
const { Product } = await import('../src/models/Product.js')
const { Settings } = await import('../src/models/Settings.js')

let server: Server
let base = ''
let token = ''
let ip = 0

async function call(method: string, path: string, body?: unknown, admin = false) {
  const res = await fetch(`${base}/api${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      // IP مختلف لكل طلب عشان محدد المعدل ميوقفش الاختبار
      'X-Forwarded-For': `10.0.0.${++ip}`,
      ...(admin ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  return { status: res.status, body: await res.json().catch(() => null) }
}

function order(items: { productId: string; quantity: number }[], expectedTotal: number, extra: object = {}) {
  return {
    customer: { name: 'أحمد محمد', phone: '٠١٠ ١٢٣٤ ٥٦٧٨', email: '' },
    shippingAddress: { governorate: 'القاهرة', city: 'المعادي', address: 'شارع 9، عمارة 5' },
    items,
    expectedTotal,
    ...extra,
  }
}
const stockOf = async (id: string) => (await Product.findById(id))!.stock

before(async () => {
  if (!uri) return
  await connectDB(uri)
  await Promise.all([Product, Category, Order, Settings, Admin].map((m) => (m as mongoose.Model<unknown>).deleteMany({})))
  await Category.create({ _id: 'cat-1', name: 'كيبوردات', slug: 'kb', description: 'وصف', icon: 'Keyboard' })
  const p = { categoryId: 'cat-1', image: 'https://example.com/a.jpg' }
  await Product.create({ ...p, _id: 'a', name: 'منتج أ', slug: 'a', price: 100, stock: 5 })
  await Product.create({ ...p, _id: 'b', name: 'منتج ب', slug: 'b', price: 50, stock: 1 })
  await Product.create({ ...p, _id: 'free', name: 'بدون مخزون', slug: 'free', price: 10 })
  await Product.create({ ...p, _id: 'draft', name: 'مسودة', slug: 'draft', price: 10, status: 'draft' })
  await Settings.create({ _id: 'site', shippingFee: 60, freeShippingThreshold: 300 })
  await Admin.create({ _id: 'admin', passwordHash: 'x' })
  token = signToken(0)
  server = app.listen(0)
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
})
after(async () => {
  server?.close()
  await mongoose.disconnect()
})

test('الطلب بيتسعر من السيرفر ويخصم المخزون ويتتبع ويتلغي مرة واحدة', options, async () => {
  const created = await call('POST', '/orders', order([{ productId: 'a', quantity: 2 }, { productId: 'free', quantity: 1 }], 270))
  assert.equal(created.status, 201, JSON.stringify(created.body))
  assert.deepEqual([created.body.subtotal, created.body.shippingFee, created.body.total], [210, 60, 270])
  assert.equal(created.body.customer, undefined)
  assert.equal(await stockOf('a'), 3)
  assert.equal(await stockOf('free'), null)

  const { orderNumber } = created.body
  assert.equal((await call('POST', '/orders/track', { orderNumber: orderNumber.toLowerCase(), phone: '+201012345678' })).status, 200)
  assert.equal((await call('POST', '/orders/track', { orderNumber, phone: '01112345678' })).status, 404)

  const { body: list } = await call('GET', '/orders?q=01012345678', undefined, true)
  assert.equal(list.total, 1)
  const id = list.orders[0].id
  assert.equal((await call('PATCH', `/orders/${id}/status`, { status: 'delivered' }, true)).body.status, 'delivered')
  assert.equal((await call('GET', '/orders/stats', undefined, true)).body.deliveredRevenue, 270)
  assert.equal((await call('PATCH', `/orders/${id}/status`, { status: 'cancelled' }, true)).status, 200)
  assert.equal(await stockOf('a'), 5)
  assert.equal((await call('PATCH', `/orders/${id}/status`, { status: 'cancelled' }, true)).status, 409)
  assert.equal(await stockOf('a'), 5)
  assert.equal(await stockOf('free'), null)
})

test('الشحن مجاني لما الطلب يوصل للحد', options, async () => {
  const { status, body } = await call('POST', '/orders', order([{ productId: 'a', quantity: 3 }], 300))
  assert.equal(status, 201)
  assert.equal(body.shippingFee, 0)
  assert.equal(await stockOf('a'), 2)
})

test('الطلب المرفوض ميخصمش أي مخزون', options, async () => {
  const before = await stockOf('a')
  const cases: [unknown, number][] = [
    [order([{ productId: 'a', quantity: 1 }], 1), 409], // إجمالي متلاعب فيه
    [order([{ productId: 'a', quantity: 1 }, { productId: 'b', quantity: 2 }], 260), 409], // b فيه قطعة واحدة
    [order([{ productId: 'b', quantity: 1 }, { productId: 'b', quantity: 1 }], 160), 409], // نفس المنتج مكرر
    [order([{ productId: 'draft', quantity: 1 }], 70), 409],
    [order([], 60), 400],
    [order([{ productId: 'a', quantity: -1 }], 0), 400],
    [order([{ productId: 'a', quantity: 1 }], 160, { customer: { name: 'أحمد محمد', phone: '123' } }), 400],
  ]
  for (const [body, status] of cases) {
    const res = await call('POST', '/orders', body)
    assert.equal(res.status, status, JSON.stringify(res.body))
  }
  assert.equal(await stockOf('a'), before)
  assert.equal(await stockOf('b'), 1)
})

test('آخر قطعة بتتباع لعميل واحد بس', options, async () => {
  const results = await Promise.all(Array.from({ length: 5 }, () => call('POST', '/orders', order([{ productId: 'b', quantity: 1 }], 110))))
  assert.equal(results.filter((r) => r.status === 201).length, 1)
  assert.equal(await stockOf('b'), 0)
})

test('بيانات الطلبات والمسودات للأدمن بس', options, async () => {
  for (const path of ['/orders', '/orders/stats', '/orders/x', '/products/admin/all', '/products/admin/draft']) {
    assert.equal((await call('GET', path)).status, 401, path)
  }
  assert.equal((await call('PATCH', '/orders/x/status', { status: 'shipped' })).status, 401)
  assert.equal((await call('GET', '/products/draft')).status, 404)
  assert.equal((await call('GET', '/products/admin/draft', undefined, true)).status, 200)
})

test('التعديل الجزئي مبيمسحش باقي البيانات', options, async () => {
  const category = await call('PUT', '/categories/cat-1', { active: false }, true)
  assert.deepEqual([category.body.active, category.body.description, category.body.icon], [false, 'وصف', 'Keyboard'])
  const product = await call('PUT', '/products/draft', { price: 20 }, true)
  assert.deepEqual([product.body.price, product.body.status, product.body.image], [20, 'draft', 'https://example.com/a.jpg'])
  assert.equal((await call('PUT', '/products/a', { stock: null }, true)).body.stock, null)
})
