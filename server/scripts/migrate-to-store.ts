// يحوّل قاعدة بيانات نسخة الأفيليت القديمة لشكل المتجر. تشغيله أكتر من مرة مفيهوش ضرر
// الاستخدام: npm run migrate
import mongoose from 'mongoose'
import { connectDB } from '../src/db.js'
import { Category } from '../src/models/Category.js'
import { Product } from '../src/models/Product.js'
import { Settings } from '../src/models/Settings.js'

// الاسم القديم للمتجر بيتبدل في النصوص اللي بتظهر للعميل
// الروابط والإيميلات الحقيقية مبتتغيرش لوحدها عشان متبوظش، بنطبعها بس
const OLD_NAME = /gear[\s_-]?flux/i
const SKIPPED_FIELDS = new Set(['_id', 'slug', 'categoryId', 'image', 'imageUrl'])
const leftAlone: string[] = []

function renameText(text: string) {
  if (!OLD_NAME.test(text)) return text
  const isAddress = /:\/\/|@|^www\./i.test(text)
  if (isAddress && !text.includes('.example')) {
    leftAlone.push(text)
    return text
  }
  return text.replace(/gear[\s_-]?flux/gi, (match) => (match === match.toLowerCase() ? 'setuply' : 'Setuply'))
}

function renameDeep(value: unknown): unknown {
  if (typeof value === 'string') return renameText(value)
  if (Array.isArray(value)) return value.map(renameDeep)
  if (value && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, renameDeep(item)]))
  }
  return value
}

async function renameStore() {
  let changed = 0
  for (const collection of [Settings.collection, Category.collection, Product.collection]) {
    for await (const doc of collection.find({})) {
      const patch: Record<string, unknown> = {}
      for (const [key, value] of Object.entries(doc)) {
        if (SKIPPED_FIELDS.has(key)) continue
        const renamed = renameDeep(value)
        if (JSON.stringify(renamed) !== JSON.stringify(value)) patch[key] = renamed
      }
      if (Object.keys(patch).length === 0) continue
      await collection.updateOne({ _id: doc._id }, { $set: patch })
      changed++
    }
  }
  console.log(`🏷️  اسم المتجر بقى Setuply (${changed} تعديل)`)
  if (leftAlone.length) console.log(`⚠️  روابط أو إيميلات لسه بالاسم القديم، راجعها من الإعدادات:\n   ${leftAlone.join('\n   ')}`)
}

async function main() {
  await connectDB(process.env.MONGODB_URI)
  const products = Product.collection
  const settings = Settings.collection

  // منتجات أمازون المستوردة مش من مخزونك، فبتتحول لمسودات لحد ما تراجع سعرها وكميتها وتنشرها
  const drafts = await products.updateMany(
    { $or: [{ source: 'amazon' }, { status: { $in: ['pending_review', 'rejected'] } }] },
    { $set: { status: 'draft' } },
  )
  console.log(`📝 ${drafts.modifiedCount} منتج مستورد من أمازون اتحول لمسودة`)

  await products.dropIndex('marketplace_1_asin_1').catch(() => {})
  await products.updateMany(
    {},
    {
      $unset: {
        asin: '', marketplace: '', images: '', availability: '', amazonUrl: '', affiliateUrl: '', source: '',
        importedAt: '', reviewedAt: '', rejectionReason: '', importJobId: '', lastRefreshedAt: '',
      },
    },
  )
  await settings.updateMany({}, { $unset: { affiliateDisclosure: '', amazonMarketplaceUrl: '' } })

  await renameStore()

  const published = await Product.countDocuments({ status: { $ne: 'draft' } })
  console.log(`📦 ${published} منتج منشور. حدد الكمية المتاحة لكل منتج من لوحة التحكم`)
  console.log('✅ خلصنا')
}

main()
  .catch((err) => {
    console.error('❌', err.message)
    process.exitCode = 1
  })
  .finally(() => mongoose.disconnect())
