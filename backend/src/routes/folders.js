import { Router } from 'express'
import { Folder } from '../models/Folder.js'
import { requireAuth } from '../middleware/auth.js'

export const foldersRouter = Router()
foldersRouter.use(requireAuth)

foldersRouter.get('/', async (request, response) => {
  const { rows } = await Folder.list()
  response.json({ docs: rows })
})

foldersRouter.post('/', async (request, response) => {
  const name = String(request.body.name || '').trim()
  if (!name) return response.status(400).json({ error: 'Folder name is required.' })
  const { rows } = await Folder.create(name)
  response.status(201).json({ doc: rows[0] })
})

foldersRouter.patch('/:id', async (request, response) => {
  const name = String(request.body.name || '').trim()
  if (!name) return response.status(400).json({ error: 'Folder name is required.' })
  const { rows } = await Folder.update(request.params.id, name)
  response.json({ doc: rows[0] })
})

foldersRouter.delete('/:id', async (request, response) => {
  await Folder.remove(request.params.id)
  response.json({ ok: true })
})
