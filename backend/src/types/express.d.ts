import type { JwtPayload } from 'jsonwebtoken'

declare global {
  namespace Express {
    interface Request {
      admin?: JwtPayload | string
      learner?: { id: number; email: string }
      fileUploadContext?: { userId: number; userName: string; purpose: string }
    }
  }
}

export {}
