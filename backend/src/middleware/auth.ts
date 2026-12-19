import jwt from 'jsonwebtoken'
import type { Request, Response, NextFunction } from 'express'

export function requireAuth(request: Request, response: Response, next: NextFunction): void {
  const token = request.cookies?.auth
  if (!token || !process.env.JWT_SECRET) {
    response.status(401).json({ error: 'Authentication required.' })
    return
  }

  try {
    request.admin = jwt.verify(token, process.env.JWT_SECRET)
    next()
  } catch {
    response.status(401).json({ error: 'Your session has expired.' })
  }
}
