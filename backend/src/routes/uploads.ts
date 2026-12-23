import { FileUploadPurpose, RoleName } from '../config/enums.js'
import { randomUUID } from 'node:crypto'
import { Router } from 'express'
import type { Request, Response } from 'express'
import { or } from '@prisma/orm-postgres/orm-client'
import { db } from '../config/db.js'
import { inMemoryUpload } from '../middleware/upload.js'
import { validateUpload } from '../middleware/upload-validation.js'
import { requireLearnerAuth, requirePasswordChangeComplete } from '../middleware/auth.js'
import { getLearnerAccess } from '../services/learner-access.js'

export const uploadsRouter = Router()
uploadsRouter.use(requireLearnerAuth)
uploadsRouter.use(requirePasswordChangeComplete)

const uploadPolicies: Record<FileUploadPurpose, { role: RoleName; permissions: string[] }> = {
  [FileUploadPurpose.MEMBER_SUBMISSION]: {
    role: RoleName.MEMBER,
    permissions: ['assessment:submit'],
  },
  [FileUploadPurpose.CURRICULUM]: {
    role: RoleName.CURRICULUM_DESIGNER,
    permissions: ['curriculum:create', 'resource:upload'],
  },
  [FileUploadPurpose.TEACHING_RESOURCE]: {
    role: RoleName.FACILITATOR,
    permissions: ['resource:upload'],
  },
}

async function loadAccess(request: Request, response: Response) {
  const learner = request.learner
  if (!learner) {
    response.status(401).json({ error: 'Authentication required.' })
    return null
  }

  const access = await getLearnerAccess(learner.id)
  if (!access) {
    response.clearCookie('auth')
    response.status(403).json({ error: 'This account has no active role assignment.' })
    return null
  }
  return access
}

function requireUploadAccess(purpose: FileUploadPurpose) {
  return async (request: Request, response: Response, next: (error?: unknown) => void) => {
    const access = await loadAccess(request, response)
    if (!access) return

    const policy = uploadPolicies[purpose]
    const isPlatformAdmin = access.roles.includes(RoleName.ADMINISTRATOR)
      || access.roles.includes(RoleName.SUB_ADMIN)
    if (!isPlatformAdmin && (!access.roles.includes(policy.role)
      || !policy.permissions.every(permission => access.permissions.includes(permission)))) {
      return response.status(403).json({ error: 'Your assigned role cannot upload files for this purpose.' })
    }

    request.fileUploadContext = { userId: access.user.id, userName: access.user.name, purpose }
    return next()
  }
}

function parseUploadId(value: string): number | null {
  const id = Number(value)
  return Number.isSafeInteger(id) && id > 0 ? id : null
}

function serializeUpload(file: {
  id: number
  label: string
  purpose: FileUploadPurpose
  originalName: string
  mimeType: string
  size: number
  createdAt: Date
  ownerId: number
  owner: { name: string } | null
}, currentUserId: number) {
  return {
    id: file.id,
    label: file.label,
    purpose: file.purpose,
    originalName: file.originalName,
    mimeType: file.mimeType,
    size: file.size,
    createdAt: file.createdAt,
    ownerName: file.owner?.name ?? "",
    isOwner: file.ownerId === currentUserId,
  }
}

uploadsRouter.get('/', async (request: Request, response: Response) => {
  const access = await loadAccess(request, response)
  if (!access) return

  const visiblePurposes: FileUploadPurpose[] = []
  if (access.permissions.includes('resource:read')) {
    visiblePurposes.push(FileUploadPurpose.CURRICULUM, FileUploadPurpose.TEACHING_RESOURCE)
  }
  if (access.permissions.includes('assessment:grade')) {
    visiblePurposes.push(FileUploadPurpose.MEMBER_SUBMISSION)
  }

  const files = visiblePurposes.length
    ? await db.orm.public.FileUpload
      .select('id', 'label', 'purpose', 'originalName', 'mimeType', 'size', 'createdAt', 'ownerId')
      .include('owner', (owner) => owner.select('name'))
      .orderBy((file) => file.createdAt.desc())
      .where((file) => or(
        file.ownerId.eq(access.user.id),
        file.purpose.in(visiblePurposes),
      ))
      .all()
    : await db.orm.public.FileUpload
      .select('id', 'label', 'purpose', 'originalName', 'mimeType', 'size', 'createdAt', 'ownerId')
      .include('owner', (owner) => owner.select('name'))
      .orderBy((file) => file.createdAt.desc())
      .where({ ownerId: access.user.id })
      .all()

  response.json({ files: files.map(file => serializeUpload(file, access.user.id)) })
})

async function createUpload(request: Request, response: Response) {
  const file = request.file
  const context = request.fileUploadContext
  if (!file || !context || typeof request.body?.label !== 'string') {
    return response.status(400).json({ error: 'A valid upload and title are required.' })
  }

  const originalName = file.originalname.replace(/\\/g, '/').split('/').pop()?.slice(0, 255)
  if (!originalName) return response.status(400).json({ error: 'The file name is invalid.' })

  const record = await db.orm.public.FileUpload
    .include('owner', (owner) => owner.select('name'))
    .create({
      ownerId: context.userId,
      purpose: context.purpose,
      label: request.body.label,
      originalName,
      mimeType: file.mimetype,
      size: file.size,
      storageKey: randomUUID(),
      content: Buffer.from(file.buffer),
    })
  return response.status(201).json({ file: serializeUpload(record, context.userId) })
}

uploadsRouter.post(
  '/member',
  requireUploadAccess(FileUploadPurpose.MEMBER_SUBMISSION),
  inMemoryUpload.single('file'),
  validateUpload,
  createUpload,
)
uploadsRouter.post(
  '/curriculum',
  requireUploadAccess(FileUploadPurpose.CURRICULUM),
  inMemoryUpload.single('file'),
  validateUpload,
  createUpload,
)
uploadsRouter.post(
  '/teaching',
  requireUploadAccess(FileUploadPurpose.TEACHING_RESOURCE),
  inMemoryUpload.single('file'),
  validateUpload,
  createUpload,
)

uploadsRouter.get('/:id/download', async (request: Request<{ id: string }>, response: Response) => {
  const access = await loadAccess(request, response)
  if (!access) return

  const id = parseUploadId(request.params.id)
  if (id === null) return response.status(400).json({ error: 'A valid file ID is required.' })

  const file = await db.orm.public.FileUpload
    .where({ id })
    .select('id', 'ownerId', 'purpose')
    .first()
  if (!file) return response.status(404).json({ error: 'File not found.' })
  const isOwner = file.ownerId === access.user.id
  const isSharedResource = (file.purpose === FileUploadPurpose.CURRICULUM
    || file.purpose === FileUploadPurpose.TEACHING_RESOURCE)
    && access.permissions.includes('resource:read')
  const isGraderSubmission = file.purpose === FileUploadPurpose.MEMBER_SUBMISSION
    && access.permissions.includes('assessment:grade')
  if (!isOwner && !isSharedResource && !isGraderSubmission) {
    return response.status(403).json({ error: 'You do not have access to this file.' })
  }
  return response.json({ url: `/api/uploads/${id}/file` })
})

uploadsRouter.get('/:id/file', async (request: Request<{ id: string }>, response: Response) => {
  const access = await loadAccess(request, response)
  if (!access) return

  const id = parseUploadId(request.params.id)
  if (id === null) return response.status(400).json({ error: 'A valid file ID is required.' })

  const file = await db.orm.public.FileUpload
    .where({ id })
    .select('ownerId', 'purpose', 'originalName', 'mimeType', 'size', 'content')
    .first()
  if (!file) return response.status(404).json({ error: 'File not found.' })

  const isOwner = file.ownerId === access.user.id
  const isSharedResource = (file.purpose === FileUploadPurpose.CURRICULUM
    || file.purpose === FileUploadPurpose.TEACHING_RESOURCE)
    && access.permissions.includes('resource:read')
  const isGraderSubmission = file.purpose === FileUploadPurpose.MEMBER_SUBMISSION
    && access.permissions.includes('assessment:grade')
  if (!isOwner && !isSharedResource && !isGraderSubmission) {
    return response.status(403).json({ error: 'You do not have access to this file.' })
  }
  if (!file.content) return response.status(410).json({ error: 'This older file has no PostgreSQL copy. Upload it again to store it in the configured database.' })

  response.setHeader('Content-Type', file.mimeType)
  response.setHeader('Content-Length', file.size)
  response.setHeader('Content-Disposition', `inline; filename*=UTF-8''${encodeURIComponent(file.originalName)}`)
  response.setHeader('X-Content-Type-Options', 'nosniff')
  return response.send(Buffer.from(file.content))
})

uploadsRouter.delete('/:id', async (request: Request<{ id: string }>, response: Response) => {
  const access = await loadAccess(request, response)
  if (!access) return

  const id = parseUploadId(request.params.id)
  if (id === null) return response.status(400).json({ error: 'A valid file ID is required.' })

  const file = await db.orm.public.FileUpload
    .where({ id })
    .select('id', 'ownerId')
    .first()
  if (!file) return response.status(404).json({ error: 'File not found.' })
  const isPlatformAdmin = access.roles.includes(RoleName.ADMINISTRATOR)
    || access.roles.includes(RoleName.SUB_ADMIN)
  if (file.ownerId !== access.user.id && !isPlatformAdmin) {
    return response.status(403).json({ error: 'You can only delete files you uploaded.' })
  }

  await db.orm.public.FileUpload.where({ id }).deleteFirst()
  return response.json({ ok: true })
})
