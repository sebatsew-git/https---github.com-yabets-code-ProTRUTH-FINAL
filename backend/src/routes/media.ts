import { Router } from 'express'
import type { Request, Response } from 'express'
import fs from 'fs/promises'
import { randomUUID } from 'node:crypto'
import path from 'path'
import { Media } from '../models/Media.js'
import { upload } from '../middleware/upload.js'
import { requireAuth } from '../middleware/auth.js'

export const mediaRouter = Router()
mediaRouter.use(requireAuth)

mediaRouter.get('/', async (request: Request, response: Response) => {
  const { rows } = await Media.list()
  response.json({ docs: rows })
})

mediaRouter.get('/:id/file', async (request: Request<{ id: string }>, response: Response) => {
  const id = Number(request.params.id)
  if (!Number.isSafeInteger(id) || id < 1) return response.status(400).json({ error: 'A valid media ID is required.' })

  const file = await Media.findFile(id)
  if (!file) return response.status(404).json({ error: 'Media not found.' })
  if (!file.content) return response.status(410).json({ error: 'This older media item is not stored in PostgreSQL.' })

  response.setHeader('Content-Type', file.mimeType || 'application/octet-stream')
  response.setHeader('Content-Disposition', `inline; filename*=UTF-8''${encodeURIComponent(file.filename)}`)
  response.setHeader('X-Content-Type-Options', 'nosniff')
  return response.send(Buffer.from(file.content))
})

mediaRouter.post('/', upload.single('file'), async (request: Request, response: Response) => {
  const alt = String(request.body.alt || '').trim()
  if (!request.file || !alt) {
    return response.status(400).json({ error: 'File and alt text are required.' })
  }
  const folderId = request.body.folderId ? Number(request.body.folderId) : null
  const { rows } = await Media.create({
    alt,
    filename: `${randomUUID()}${path.extname(request.file.originalname).toLowerCase()}`,
    mimeType: request.file.mimetype,
    size: request.file.size,
    content: Buffer.from(request.file.buffer),
    folderId,
  })
  response.status(201).json({ doc: rows[0] })
})

mediaRouter.delete('/:id', async (request: Request<{ id: string }>, response: Response) => {
  const { rows } = await Media.remove(request.params.id)
  if (rows[0]?.filename) {
    await fs.unlink(path.resolve(process.cwd(), 'uploads', rows[0].filename)).catch(() => {})
  }
  response.json({ ok: true })
})
