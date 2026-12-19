import type { JwtPayload } from 'jsonwebtoken'
import type { FileUploadPurpose } from '@prisma/client'

declare global {
  namespace Express {
    interface Request {
      admin?: JwtPayload | string
      learner?: { id: number; email: string }
      fileUploadContext?: { userId: number; userName: string; purpose: FileUploadPurpose }
    }
  }
}

export {}
