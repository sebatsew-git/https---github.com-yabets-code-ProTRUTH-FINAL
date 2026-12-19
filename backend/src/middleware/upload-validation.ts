import { fileTypeFromBuffer } from 'file-type'
import { z } from 'zod'
import type { NextFunction, Request, Response } from 'express'

const allowedMimeTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'] as const
const maxFileSize = 5 * 1024 * 1024

const uploadedFileSchema = z.object({
  size: z.number().int().positive().max(maxFileSize),
  mimetype: z.enum(allowedMimeTypes),
})

const labelSchema = z.string().trim().min(1).max(120)

export async function validateUpload(request: Request, response: Response, next: NextFunction) {
  const file = request.file
  if (!file) return response.status(400).json({ error: 'Choose a file to upload.' })

  const fileResult = uploadedFileSchema.safeParse({
    size: file.size,
    mimetype: file.mimetype,
  })
  if (!fileResult.success) {
    return response.status(400).json({
      error: 'The file must be a PDF, JPEG, PNG, or WebP no larger than 5 MB.',
      details: fileResult.error.issues.map(({ path, message }) => ({
        field: path.join('.'),
        message,
      })),
    })
  }

  const labelResult = labelSchema.safeParse(request.body?.label)
  if (!labelResult.success) {
    return response.status(400).json({
      error: 'Enter a file title of 1–120 characters.',
      details: labelResult.error.issues.map(({ path, message }) => ({
        field: path.join('.'),
        message,
      })),
    })
  }

  const detectedType = await fileTypeFromBuffer(file.buffer)
  if (!detectedType || detectedType.mime !== file.mimetype) {
    return response.status(400).json({ error: 'The file contents do not match an allowed file type.' })
  }

  request.body.label = labelResult.data
  return next()
}
