import { Router } from 'express'
import type { Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { Admin } from '../models/Admin.js'

export const authRouter = Router()

authRouter.post('/login', async (request: Request, response: Response) => {
  const email = String(request.body.email || '').trim().toLowerCase()
  const password = String(request.body.password || '')
  if (!email || !password) return response.status(400).json({ error: 'Email and password are required.' })

  try {
    const { rows } = await Admin.findByEmail(email)
    const admin = rows[0]
    if (!admin?.password_hash || !(await bcrypt.compare(password, admin.password_hash))) {
      return response.status(401).json({ error: 'Invalid email or password.' })
    }
    if (!process.env.JWT_SECRET) {
      return response.status(503).json({ error: 'Server authentication is not configured.' })
    }
    const token = jwt.sign({ id: admin.id, email: admin.email }, process.env.JWT_SECRET, { expiresIn: '8h' })
    response.cookie('auth', token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' })
    response.json({ admin: { id: admin.id, email: admin.email } })
  } catch {
    response.status(503).json({ error: 'Database authentication is unavailable.' })
  }
})

authRouter.post('/logout', (request: Request, response: Response) => {
  response.clearCookie('auth')
  response.json({ ok: true })
})

authRouter.get('/session', (request: Request, response: Response) => {
  const token = request.cookies?.auth
  if (!token) return response.status(401).json({ error: 'Not signed in.' })
  if (!process.env.JWT_SECRET) {
    return response.status(503).json({ error: 'Server authentication is not configured.' })
  }
  try {
    response.json({ admin: jwt.verify(token, process.env.JWT_SECRET) })
  } catch {
    response.status(401).json({ error: 'Session expired.' })
  }
})
