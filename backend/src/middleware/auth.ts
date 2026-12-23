import jwt from 'jsonwebtoken'
import type { Request, Response, NextFunction } from 'express'
import { UserStatus } from '../models/enums.js'
import { prisma } from '../config/db.js'
import { jwtSecret } from '../config/app-config.js'

export function requireAuth(request: Request, response: Response, next: NextFunction): void {
  const token = request.cookies?.auth
  if (!token || !jwtSecret) {
    response.status(401).json({ error: 'Authentication required.' })
    return
  }

  try {
    const payload = jwt.verify(token, jwtSecret)
    if (typeof payload === 'string' || payload.type !== 'admin') {
      response.status(403).json({ error: 'Administrator access is required.' })
      return
    }
    request.admin = payload
    next()
  } catch {
    response.status(401).json({ error: 'Your session has expired.' })
  }
}

export function requireLearnerAuth(request: Request, response: Response, next: NextFunction): void {
  const token = request.cookies?.auth
  const secret = jwtSecret
  if (!token || !secret) {
    response.status(401).json({ error: 'Authentication required.' })
    return
  }

  try {
    const payload = jwt.verify(token, secret)
    if (typeof payload === 'string' || payload.type !== 'learner'
      || typeof payload.id !== 'number' || typeof payload.email !== 'string') {
      response.status(401).json({ error: 'Your session has expired.' })
      return
    }
    request.learner = { id: payload.id, email: payload.email }
    next()
  } catch {
    response.status(401).json({ error: 'Your session has expired.' })
  }
}

export async function requirePasswordChangeComplete(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  const learner = request.learner
  if (!learner) {
    response.status(401).json({ error: 'Authentication required.' })
    return
  }

  const user = await prisma.orm.public.User
    .select('status', 'mustChangePassword')
    .where({ id: learner.id })
    .first()
  if (!user || user.status !== UserStatus.ACTIVE) {
    response.clearCookie('auth')
    response.status(401).json({ error: 'Your account is unavailable.' })
    return
  }
  if (user.mustChangePassword) {
    response.status(403).json({ error: 'Change your temporary password before continuing.' })
    return
  }
  next()
}
