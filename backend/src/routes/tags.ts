import { Router } from 'express'
import type { Request, Response } from 'express'
import { Tag } from '../models/Tag.js'
import { requireAuth } from '../middleware/auth.js'

export const tagsRouter = Router()
tagsRouter.use(requireAuth)

tagsRouter.get('/', async (request: Request, response: Response) => {
  const { rows } = await Tag.list()
  response.json({ docs: rows })
})

tagsRouter.post('/', async (request: Request, response: Response) => {
  const name = String(request.body.name || '').trim()
  if (!name) return response.status(400).json({ error: 'Tag name is required.' })
  const { rows } = await Tag.create(name)
  response.status(201).json({ doc: rows[0] })
})

tagsRouter.patch('/:id', async (request: Request<{ id: string }>, response: Response) => {
  const name = String(request.body.name || '').trim()
  if (!name) return response.status(400).json({ error: 'Tag name is required.' })
  const { rows } = await Tag.update(request.params.id, name)
  response.json({ doc: rows[0] })
})

tagsRouter.delete('/:id', async (request: Request<{ id: string }>, response: Response) => {
  await Tag.remove(request.params.id)
  response.json({ ok: true })
})
