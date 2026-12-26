// يعمل أو يغير باسورد لوحة التحكم
// الاستخدام: npm run set-password -- "الباسورد الجديد"
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import { connectDB } from '../src/db.js'
import { Admin } from '../src/models/Admin.js'

async function main() {
  const password = process.argv[2]
  if (!password || password.length < 8) {
    throw new Error('اكتب باسورد 8 حروف على الأقل، كده: npm run set-password -- "MyStrongPass123"')
  }
  await connectDB(process.env.MONGODB_URI)
  const passwordHash = await bcrypt.hash(password, 12)
  const existing = await Admin.findById('admin')
  if (existing) {
    existing.passwordHash = passwordHash
    existing.tokenVersion += 1
    await existing.save()
    console.log('✅ الباسورد اتغير، وكل الجلسات القديمة اتقفلت')
  } else {
    await Admin.create({ _id: 'admin', passwordHash })
    console.log('✅ حساب الأدمن اتعمل')
  }
}

main()
  .catch((err) => {
    console.error('❌', err.message)
    process.exitCode = 1
  })
  .finally(() => mongoose.disconnect())
