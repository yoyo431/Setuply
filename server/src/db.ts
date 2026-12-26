import mongoose from 'mongoose'
import { config } from './config.js'

// الاتصال بيتخزن عشان يتعاد استخدامه (مهم لو السيرفر شغال كـ Serverless على Vercel)
let connecting: Promise<typeof mongoose> | null = null

export function connectDB(uri = config.mongoUri): Promise<typeof mongoose> {
  if (mongoose.connection.readyState === 1) return Promise.resolve(mongoose)
  if (!connecting) {
    connecting = mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 }).catch((err) => {
      connecting = null
      throw err
    })
  }
  return connecting
}
