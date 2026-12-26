import 'dotenv/config'

function required(name: string): string {
  const value = process.env[name]
  if (!value) throw new Error(`متغير البيئة ${name} مش موجود. راجع ملف .env (فيه مثال في .env.example)`)
  return value
}

export const config = {
  port: Number(process.env.PORT) || 4000,
  get mongoUri() {
    return required('MONGODB_URI')
  },
  get jwtSecret() {
    return required('JWT_SECRET')
  },
  jwtExpiresIn: (process.env.JWT_EXPIRES_IN || '7d') as `${number}d`,
  // روابط الواجهة المسموح لها تكلم السيرفر، مفصولة بفاصلة. لو فاضية: الكل مسموح
  corsOrigins: (process.env.CORS_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
}
