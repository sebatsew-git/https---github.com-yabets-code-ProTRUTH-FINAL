import { Router } from 'express'
import type { Request, Response } from 'express'
import { Folder } from '../models/Folder.js'
import { requireAuth } from '../middleware/auth.js'

export const foldersRouter = Router()
foldersRouter.use(requireAuth)

foldersRouter.get('/', async (request: Request, response: Response) => {
  const { rows } = await Folder.list()
  response.json({ docs: rows })
})

foldersRouter.post('/', async (request: Request, response: Response) => {
  const name = String(request.body.name || '').trim()
  if (!name) return response.status(400).json({ error: 'Folder name is required.' })
  const { rows } = await Folder.create(name)
  response.status(201).json({ doc: rows[0] })
})

foldersRouter.patch('/:id', async (request: Request<{ id: string }>, response: Response) => {
  const name = String(request.body.name || '').trim()
  if (!name) return response.status(400).json({ error: 'Folder name is required.' })
  const { rows } = await Folder.update(request.params.id, name)
  response.json({ doc: rows[0] })
})

foldersRouter.delete('/:id', async (request: Request<{ id: string }>, response: Response) => {
  await Folder.remove(request.params.id)
  response.json({ ok: true })
})
