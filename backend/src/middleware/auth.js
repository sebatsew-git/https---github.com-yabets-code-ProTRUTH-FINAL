import jwt from 'jsonwebtoken'

export function requireAuth(request, response, next) {
  const token = request.cookies?.auth
  if (!token) return response.status(401).json({ error: 'Authentication required.' })

  try {
    request.admin = jwt.verify(token, process.env.JWT_SECRET)
    next()
  } catch {
    response.status(401).json({ error: 'Your session has expired.' })
  }
}
