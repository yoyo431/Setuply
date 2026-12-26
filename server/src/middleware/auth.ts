import type { NextFunction, Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import { config } from '../config.js'
import { Admin } from '../models/Admin.js'

interface TokenPayload {
  sub: string
  v: number
}

export function signToken(tokenVersion: number): string {
  return jwt.sign({ sub: 'admin', v: tokenVersion }, config.jwtSecret, { expiresIn: config.jwtExpiresIn })
}

// يتأكد إن الطلب جاي من الأدمن (Authorization: Bearer <token>)
export async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : ''
  if (!token) return res.status(401).json({ error: 'لازم تسجل دخول الأول.' })

  let payload: TokenPayload
  try {
    payload = jwt.verify(token, config.jwtSecret) as unknown as TokenPayload
  } catch {
    return res.status(401).json({ error: 'الجلسة انتهت، سجل دخول تاني.' })
  }

  const admin = await Admin.findById('admin').lean()
  if (!admin || admin.tokenVersion !== payload.v) {
    return res.status(401).json({ error: 'الجلسة انتهت، سجل دخول تاني.' })
  }
  next()
}
