// ينقل البيانات التجريبية الموجودة في الواجهة (src/data) لقاعدة البيانات
// الاستخدام:
//   npm run seed            ← يضيف البيانات لو القاعدة فاضية بس
//   npm run seed -- --catalog ← يضيف منتجات الكتالوج الجديدة لقاعدة فيها بيانات، ويشيل الـ 23 منتج التجريبي القديم بس
//   npm run seed -- --reset ← يمسح المنتجات والأقسام والإعدادات ويرجع البيانات التجريبية
import mongoose from 'mongoose'
import { connectDB } from '../src/db.js'
import { Product } from '../src/models/Product.js'
import { Category } from '../src/models/Category.js'
import { Settings } from '../src/models/Settings.js'
import { demoProducts } from '../../src/data/products.js'
import { demoCategories } from '../../src/data/categories.js'
import { defaultSettings } from '../../src/data/settings.js'

const reset = process.argv.includes('--reset')
const catalog = process.argv.includes('--catalog')

// أرقام المنتجات التجريبية اللي كانت في النسخ القديمة
const OLD_DEMO_ID = /^p-(kb|mouse|headset|mousepad|mic|webcam|stand|cooling|charger|cable|hub|monitor|gaming|pc|storage)-0\d$/

// منتجاتك والطلبات والإعدادات بتفضل زي ما هي، ومنتج موجود بنفس الرقم مبيتعدلش
async function addCatalog() {
  const removed = await Product.deleteMany({ _id: OLD_DEMO_ID })
  await Category.updateOne(
    { _id: 'cat-cooling-pads', slug: 'cooling-pads' },
    { $set: { name: 'التبريد', slug: 'cooling', description: 'مبردات معالج هوائية ومائية ومراوح للكيسة.' } },
  )
  for (const { id, ...category } of demoCategories) {
    if (!(await Category.exists({ $or: [{ _id: id }, { slug: category.slug }] }))) await Category.create({ _id: id, ...category })
  }
  let added = 0
  for (const { id, ...product } of demoProducts) {
    if (await Product.exists({ $or: [{ _id: id }, { slug: product.slug }] })) continue
    await Product.create({ _id: id, ...product })
    added++
  }
  console.log(`📦 اتضاف ${added} منتج، واتشال ${removed.deletedCount} منتج تجريبي قديم`)
}

async function main() {
  await connectDB(process.env.MONGODB_URI)

  if (catalog) {
    await addCatalog()
    console.log('✅ خلصنا')
    return
  }

  if (reset) {
    await Promise.all([Product.deleteMany({}), Category.deleteMany({}), Settings.deleteMany({})])
    console.log('🧹 اتمسحت البيانات القديمة')
  }

  if ((await Category.estimatedDocumentCount()) === 0) {
    await Category.insertMany(
      demoCategories.map(({ id, createdAt, updatedAt, ...c }) => ({
        _id: id,
        ...c,
        createdAt: new Date(createdAt),
        updatedAt: new Date(updatedAt),
      })),
    )
    console.log(`📁 اتضاف ${demoCategories.length} قسم`)
  } else {
    console.log('📁 الأقسام موجودة بالفعل، مفيش إضافة')
  }

  if ((await Product.estimatedDocumentCount()) === 0) {
    await Product.insertMany(
      demoProducts.map(({ id, createdAt, updatedAt, ...p }) => ({
        _id: id,
        ...p,
        createdAt: new Date(createdAt),
        updatedAt: new Date(updatedAt),
      })),
    )
    console.log(`📦 اتضاف ${demoProducts.length} منتج`)
  } else {
    console.log('📦 المنتجات موجودة بالفعل، مفيش إضافة')
  }

  if (!(await Settings.exists({ _id: 'site' }))) {
    await Settings.create({ _id: 'site', ...defaultSettings })
    console.log('⚙️  اتضافت الإعدادات')
  }

  console.log('✅ خلصنا')
}

main()
  .catch((err) => {
    console.error('❌', err.message)
    process.exitCode = 1
  })
  .finally(() => mongoose.disconnect())
