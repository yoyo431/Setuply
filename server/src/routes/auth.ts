import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { Admin } from '../models/Admin.js'
import { requireAdmin, signToken } from '../middleware/auth.js'

export const authRouter = Router()

// حماية بسيطة ضد تجربة باسوردات كتير ورا بعض: 10 محاولات غلط كل 15 دقيقة لكل IP
const WINDOW_MS = 15 * 60 * 1000
const MAX_ATTEMPTS = 10
const failedAttempts = new Map<string, { count: number; first: number }>()

function tooManyAttempts(ip: string): boolean {
  const entry = failedAttempts.get(ip)
  if (!entry) return false
  if (Date.now() - entry.first > WINDOW_MS) {
    failedAttempts.delete(ip)
    return false
  }
  return entry.count >= MAX_ATTEMPTS
}

function recordFailure(ip: string) {
  const entry = failedAttempts.get(ip)
  if (!entry || Date.now() - entry.first > WINDOW_MS) failedAttempts.set(ip, { count: 1, first: Date.now() })
  else entry.count++
}

authRouter.post('/login', async (req, res) => {
  const ip = req.ip || 'unknown'
  if (tooManyAttempts(ip)) {
    return res.status(429).json({ error: 'محاولات كتير غلط. استنى ربع ساعة وجرب تاني.' })
  }
  const { password } = z.object({ password: z.string().min(1) }).parse(req.body)
  const admin = await Admin.findById('admin')
  if (!admin) {
    return res.status(503).json({ error: 'حساب الأدمن لسه متعملش. شغل npm run set-password في فولدر السيرفر.' })
  }
  const ok = await bcrypt.compare(password, admin.passwordHash)
  if (!ok) {
    recordFailure(ip)
    return res.status(401).json({ error: 'كلمة المرور غير صحيحة، حاول تاني.' })
  }
  failedAttempts.delete(ip)
  res.json({ token: signToken(admin.tokenVersion) })
})

authRouter.get('/me', requireAdmin, (_req, res) => {
  res.json({ ok: true })
})

authRouter.post('/change-password', requireAdmin, async (req, res) => {
  const { currentPassword, newPassword } = z
    .object({ currentPassword: z.string().min(1), newPassword: z.string().min(8, 'كلمة المرور الجديدة لازم تكون 8 حروف على الأقل.') })
    .parse(req.body)
  const admin = await Admin.findById('admin')
  if (!admin || !(await bcrypt.compare(currentPassword, admin.passwordHash))) {
    return res.status(400).json({ error: 'كلمة المرور الحالية غير صحيحة.' })
  }
  admin.passwordHash = await bcrypt.hash(newPassword, 12)
  admin.tokenVersion += 1
  await admin.save()
  // توكن جديد عشان الأدمن يفضل داخل، وكل الأجهزة التانية تخرج
  res.json({ token: signToken(admin.tokenVersion) })
})
