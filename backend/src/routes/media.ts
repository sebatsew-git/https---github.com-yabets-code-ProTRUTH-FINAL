import { Router } from 'express'
import type { Request, Response } from 'express'
import fs from 'fs/promises'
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

mediaRouter.post('/', upload.single('file'), async (request: Request, response: Response) => {
  const alt = String(request.body.alt || '').trim()
  if (!request.file || !alt) {
    if (request.file) await fs.unlink(request.file.path).catch(() => {})
    return response.status(400).json({ error: 'File and alt text are required.' })
  }
  const folderId = request.body.folderId ? Number(request.body.folderId) : null
  const { rows } = await Media.create({
    alt,
    filename: request.file.filename,
    mimeType: request.file.mimetype,
    size: request.file.size,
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
