import jwt from 'jsonwebtoken'
import type { Request, Response, NextFunction } from 'express'
import { db, jwtSecret } from '../config/db.js'
import { UserStatus } from '../config/enums.js'

export function requireAuth(request: Request, response: Response, next: NextFunction): void {
  const token = request.cookies?.auth
  if (!token) {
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
  if (!token) {
    response.status(401).json({ error: 'Authentication required.' })
    return
  }

  try {
    const payload = jwt.verify(token, jwtSecret)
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

  const user = await db.orm.public.User
    .where({ id: learner.id })
    .select('status', 'mustChangePassword')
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
