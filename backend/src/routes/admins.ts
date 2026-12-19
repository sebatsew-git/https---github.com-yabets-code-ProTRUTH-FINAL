import { Router } from 'express'
import type { Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import { Admin } from '../models/Admin.js'
import { requireAuth } from '../middleware/auth.js'

export const adminsRouter = Router()
adminsRouter.use(requireAuth)

adminsRouter.get('/', async (request: Request, response: Response) => {
  const { rows } = await Admin.list()
  response.json({ docs: rows })
})

adminsRouter.post('/', async (request: Request, response: Response) => {
  const email = String(request.body.email || '').trim().toLowerCase()
  const password = String(request.body.password || '')
  if (!email || password.length < 8) {
    return response.status(400).json({ error: 'A valid email and password of at least 8 characters are required.' })
  }
  const passwordHash = await bcrypt.hash(password, 12)
  const { rows } = await Admin.create(email, passwordHash)
  response.status(201).json({ doc: rows[0] })
})

adminsRouter.delete('/:id', async (request: Request<{ id: string }>, response: Response) => {
  await Admin.remove(request.params.id)
  response.json({ ok: true })
})
