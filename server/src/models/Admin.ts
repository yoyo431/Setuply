import { Schema, model } from 'mongoose'

// حساب الأدمن (واحد بس). الباسورد محفوظ مشفر بـ bcrypt، عمره ما بيتخزن كنص عادي
const adminSchema = new Schema(
  {
    _id: { type: String, default: 'admin' },
    passwordHash: { type: String, required: true },
    // بيتغير مع كل تغيير باسورد، فأي توكن قديم يبطل
    tokenVersion: { type: Number, default: 0 },
  },
  { versionKey: false, timestamps: true },
)

export const Admin = model('Admin', adminSchema)
