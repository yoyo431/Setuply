import express, { type ErrorRequestHandler } from 'express'
import cors from 'cors'
import { ZodError } from 'zod'
import mongoose from 'mongoose'
import { config } from './config.js'
import { connectDB } from './db.js'
import { authRouter } from './routes/auth.js'
import { productsRouter } from './routes/products.js'
import { categoriesRouter } from './routes/categories.js'
import { settingsRouter } from './routes/settings.js'
import { ordersRouter } from './routes/orders.js'

export const app = express()

app.set('trust proxy', 1)
app.use(cors(config.corsOrigins.length ? { origin: config.corsOrigins } : undefined))
app.use(express.json({ limit: '1mb' }))

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' })
})

// يتأكد إن فيه اتصال بقاعدة البيانات قبل أي طلب
app.use('/api', async (_req, _res, next) => {
  await connectDB()
  next()
})

app.use('/api/auth', authRouter)
app.use('/api/products', productsRouter)
app.use('/api/categories', categoriesRouter)
app.use('/api/settings', settingsRouter)
app.use('/api/orders', ordersRouter)

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'المسار ده مش موجود.' })
})

const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ZodError) {
    return res.status(400).json({ error: err.issues[0]?.message || 'البيانات المبعوتة فيها مشكلة.', details: err.issues })
  }
  if (err?.code === 11000) {
    return res.status(409).json({ error: 'فيه عنصر تاني بنفس الرابط (slug). غيّره وجرب تاني.' })
  }
  if (err instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({ error: Object.values(err.errors)[0]?.message || 'البيانات المبعوتة فيها مشكلة.' })
  }
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'صيغة JSON غير صحيحة.' })
  }
  if (typeof err?.status === 'number' && err.status < 500) {
    return res.status(err.status).json({ error: err.message })
  }
  console.error(err)
  res.status(500).json({ error: 'حصلت مشكلة في السيرفر.' })
}
app.use(errorHandler)

export default app
