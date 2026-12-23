import { Router } from 'express'
import type { Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { RoleName, UserStatus } from '../models/enums.js'
import { prisma } from '../config/db.js'
import { jwtSecret } from '../config/app-config.js'
import { withPrismaRetry } from '../lib/prismaRetry.js'
import { requireLearnerAuth } from '../middleware/auth.js'
import { Admin } from '../models/Admin.js'
import { getLearnerAccess } from '../services/learner-access.js'

export const authRouter = Router()

function hasOnlyFields(input: Record<string, unknown>, fields: string[]): boolean {
  return Object.keys(input).every((field) => fields.includes(field))
}

authRouter.post('/login', async (request: Request, response: Response) => {
  const body: unknown = request.body
  if (!body || typeof body !== 'object' || Array.isArray(body)
    || !hasOnlyFields(body as Record<string, unknown>, ['email', 'password'])) {
    return response.status(400).json({ error: 'Email and password are required.' })
  }
  const input = body as Record<string, unknown>
  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : ''
  const password = typeof input.password === 'string' ? input.password : ''
  if (!email || !password) return response.status(400).json({ error: 'Email and password are required.' })

  try {
    const { rows } = await Admin.findByEmail(email)
    const admin = rows[0]
    if (!admin?.password_hash || !(await bcrypt.compare(password, admin.password_hash))) {
      return response.status(401).json({ error: 'Invalid email or password.' })
    }
    if (!jwtSecret) {
      return response.status(503).json({ error: 'Server authentication is not configured.' })
    }
    const token = jwt.sign({ id: admin.id, email: admin.email, type: 'admin' }, jwtSecret, { expiresIn: '8h' })
    response.cookie('auth', token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' })
    response.json({ admin: { id: admin.id, email: admin.email } })
  } catch {
    response.status(503).json({ error: 'Database authentication is unavailable.' })
  }
})

authRouter.post('/signup', async (request: Request, response: Response) => {
  const body: unknown = request.body
  if (!body || typeof body !== 'object' || Array.isArray(body)
    || !hasOnlyFields(body as Record<string, unknown>, ['name', 'email', 'password'])) {
    return response.status(400).json({ error: 'Name, email, and password are required.' })
  }

  const input = body as Record<string, unknown>
  const name = typeof input.name === 'string' ? input.name.trim() : ''
  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : ''
  const password = typeof input.password === 'string' ? input.password : ''
  if (!name || name.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    || email.length > 254 || password.length < 8 || password.length > 72) {
    return response.status(400).json({
      error: 'Enter a name, valid email, and password between 8 and 72 characters.',
    })
  }

  const secret = jwtSecret
  if (!secret) return response.status(503).json({ error: 'Server authentication is not configured.' })

  const memberRole = await prisma.orm.public.Role.where({ name: RoleName.MEMBER }).first()
  const memberRole = await withPrismaRetry(() =>
    prisma.role.findUnique({ where: { name: RoleName.MEMBER } }),
  )
  if (!memberRole) {
    return response.status(503).json({ error: 'Learner registration is not configured on this server.' })
  }

  const passwordHash = await bcrypt.hash(password, 12)
  try {
    const existingUser = await prisma.orm.public.User.select('id').where({ email }).first()
    if (existingUser) {
      return response.status(409).json({ error: 'An account with this email already exists.' })
    }
    const user = await prisma.transaction(async (tx) => {
      const created = await tx.orm.public.User
        .select('id', 'name', 'email')
        .create({
          name,
          email,
          passwordHash,
          status: UserStatus.ACTIVE,
        })
      await tx.orm.public.UserRole.create({ userId: created.id, roleId: memberRole.id })
      return created
    })
    const token = jwt.sign({ id: user.id, email: user.email, type: 'learner' }, secret, { expiresIn: '8h' })
    response.cookie('auth', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
    })
    return response.status(201).json({ user })
  } catch (error) {
    throw error
  }
})

authRouter.post('/learner/login', async (request: Request, response: Response) => {
  const body: unknown = request.body
  if (!body || typeof body !== 'object' || Array.isArray(body)
    || !hasOnlyFields(body as Record<string, unknown>, ['email', 'password'])) {
    return response.status(400).json({ error: 'Email and password are required.' })
  }
  const input = body as Record<string, unknown>
  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : ''
  const password = typeof input.password === 'string' ? input.password : ''
  if (!email || !password) {
    return response.status(400).json({ error: 'Email and password are required.' })
  }

  const secret = jwtSecret
  if (!secret) return response.status(503).json({ error: 'Server authentication is not configured.' })

  const user = await prisma.orm.public.User.where({ email }).first()
  if (!user || user.status !== UserStatus.ACTIVE || !user.passwordHash
    || !(await bcrypt.compare(password, user.passwordHash))) {
    return response.status(401).json({ error: 'Invalid email or password.' })
  }

  const token = jwt.sign({ id: user.id, email: user.email, type: 'learner' }, secret, { expiresIn: '8h' })
  response.cookie('auth', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  })
  return response.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      mustChangePassword: user.mustChangePassword,
    },
  })
})

authRouter.post('/learner/change-password', requireLearnerAuth, async (request: Request, response: Response) => {
  const learner = request.learner
  if (!learner) return response.status(401).json({ error: 'Authentication required.' })

  const body: unknown = request.body
  if (!body || typeof body !== 'object' || Array.isArray(body)
    || !hasOnlyFields(body as Record<string, unknown>, ['currentPassword', 'newPassword'])) {
    return response.status(400).json({ error: 'Current and new passwords are required.' })
  }
  const input = body as Record<string, unknown>
  const currentPassword = typeof input.currentPassword === 'string' ? input.currentPassword : ''
  const newPassword = typeof input.newPassword === 'string' ? input.newPassword : ''
  if (!currentPassword || newPassword.length < 12 || newPassword.length > 72) {
    return response.status(400).json({ error: 'Choose a new password between 12 and 72 characters.' })
  }

  const user = await prisma.orm.public.User
    .select('passwordHash', 'status')
    .where({ id: learner.id })
    .first()
  if (!user || user.status !== UserStatus.ACTIVE || !user.passwordHash) {
    response.clearCookie('auth')
    return response.status(401).json({ error: 'Your account is unavailable.' })
  }
  if (!(await bcrypt.compare(currentPassword, user.passwordHash))) {
    return response.status(400).json({ error: 'Current password is incorrect.' })
  }
  if (await bcrypt.compare(newPassword, user.passwordHash)) {
    return response.status(400).json({ error: 'Choose a password you have not used before.' })
  }

  await prisma.orm.public.User
    .where({ id: learner.id })
    .updateFirst({ passwordHash: await bcrypt.hash(newPassword, 12), mustChangePassword: false })
  return response.json({ ok: true })
})

authRouter.post('/learner/logout', (request: Request, response: Response) => {
  response.clearCookie('auth')
  response.json({ ok: true })
})

authRouter.get('/learner/session', requireLearnerAuth, async (request: Request, response: Response) => {
  const learner = request.learner
  if (!learner) return response.status(401).json({ error: 'Authentication required.' })

  const access = await getLearnerAccess(learner.id)
  if (!access) {
    response.clearCookie('auth')
    return response.status(403).json({ error: 'This account has no active role assignment.' })
  }

  response.json(access)
})

authRouter.post('/logout', (request: Request, response: Response) => {
  response.clearCookie('auth')
  response.json({ ok: true })
})

authRouter.get('/session', (request: Request, response: Response) => {
  const token = request.cookies?.auth
  if (!token) return response.status(401).json({ error: 'Not signed in.' })
  if (!jwtSecret) {
    return response.status(503).json({ error: 'Server authentication is not configured.' })
  }
  try {
    const session = jwt.verify(token, jwtSecret)
    if (typeof session === 'string' || session.type !== 'admin') {
      return response.status(401).json({ error: 'Session expired.' })
    }
    response.json({ admin: session })
  } catch {
    response.status(401).json({ error: 'Session expired.' })
  }
})
