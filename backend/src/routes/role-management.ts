import { randomBytes } from 'node:crypto'
import bcrypt from 'bcryptjs'
import { Router } from 'express'
import type { Request, Response } from 'express'
import { RoleName, UserStatus } from '../models/enums.js'
import { prisma } from '../config/db.js'
import { requireLearnerAuth, requirePasswordChangeComplete } from '../middleware/auth.js'
import { getLearnerAccess, MAIN_ADMIN_EMAIL } from '../services/learner-access.js'

const regularRoles: RoleName[] = [
  RoleName.MEMBER,
  RoleName.TRAINING_COORDINATOR,
  RoleName.CURRICULUM_DESIGNER,
  RoleName.FACILITATOR,
  RoleName.ASSESSMENT_OFFICER,
]

type Manager = NonNullable<Awaited<ReturnType<typeof getLearnerAccess>>> & {
  isMainAdmin: boolean
}

class RoleManagementError extends Error {
  constructor(readonly status: number, message: string) {
    super(message)
  }
}

export const roleManagementRouter = Router()
roleManagementRouter.use(requireLearnerAuth)
roleManagementRouter.use(requirePasswordChangeComplete)

async function getManager(request: Request, response: Response): Promise<Manager | null> {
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
  if (!access.permissions.includes('role:manage')) {
    response.status(403).json({ error: 'You are not allowed to manage user roles.' })
    return null
  }

  return {
    ...access,
    isMainAdmin: access.user.email.toLowerCase() === MAIN_ADMIN_EMAIL
      && access.roles.includes(RoleName.ADMINISTRATOR),
  }
}

function parseUserId(value: string): number | null {
  const id = Number(value)
  return Number.isSafeInteger(id) && id > 0 ? id : null
}

function selectedRoles(body: unknown, manager: Manager): RoleName[] {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new RoleManagementError(400, 'Submit a list of role names.')
  }

  const input = body as Record<string, unknown>
  if (Object.keys(input).length !== 1 || !Object.prototype.hasOwnProperty.call(input, 'roles')) {
    throw new RoleManagementError(400, 'Only the roles field can be updated.')
  }
  const value = input.roles
  if (!Array.isArray(value) || value.some(role => typeof role !== 'string')) {
    throw new RoleManagementError(400, 'Submit a list of role names.')
  }

  const roles = value as RoleName[]
  if (new Set(roles).size !== roles.length) {
    throw new RoleManagementError(400, 'A role can only be selected once.')
  }
  if (roles.includes(RoleName.ADMINISTRATOR)) {
    throw new RoleManagementError(403, 'The main administrator role cannot be assigned.')
  }
  if (roles.includes(RoleName.SUB_ADMIN)) {
    if (!manager.isMainAdmin) {
      throw new RoleManagementError(403, 'Only the main administrator can appoint a sub-administrator.')
    }
    if (roles.length !== 1) {
      throw new RoleManagementError(400, 'The sub-administrator role must be assigned by itself.')
    }
    return [RoleName.SUB_ADMIN]
  }
  if (roles.length > 3) {
    throw new RoleManagementError(400, 'A client can have no more than three roles.')
  }
  if (roles.some(role => !regularRoles.includes(role as RoleName))) {
    throw new RoleManagementError(400, 'One or more selected roles are not assignable.')
  }

  return roles as RoleName[]
}

roleManagementRouter.get('/users', async (request: Request, response: Response) => {
  const manager = await getManager(request, response)
  if (!manager) return

  const users = await prisma.orm.public.User
    .select('id', 'name', 'email', 'status', 'mustChangePassword')
    .include('roles', (userRole) => userRole.include('role', (role) => role.select('name')))
    .orderBy([(user) => user.name.asc(), (user) => user.email.asc()])
    .all()

  response.json({
    users: users.map(user => ({
      id: user.id,
      name: user.name,
      email: user.email,
      status: user.status,
      mustChangePassword: user.mustChangePassword,
      roles: user.roles.map(({ role }) => role?.name),
    })),
    assignableRoles: manager.isMainAdmin
      ? [...regularRoles, RoleName.SUB_ADMIN]
      : regularRoles,
    isMainAdmin: manager.isMainAdmin,
    mainAdminEmail: MAIN_ADMIN_EMAIL,
  })
})

roleManagementRouter.put('/users/:id/roles', async (request: Request, response: Response) => {
  const manager = await getManager(request, response)
  if (!manager) return

  const userId = parseUserId(Array.isArray(request.params.id) ? '' : request.params.id)
  if (userId === null) return response.status(400).json({ error: 'A valid user ID is required.' })

  let roles: RoleName[]
  try {
    roles = selectedRoles(request.body, manager)
  } catch (error) {
    if (error instanceof RoleManagementError) {
      return response.status(error.status).json({ error: error.message })
    }
    throw error
  }

  try {
    const user = await prisma.transaction(async (tx) => {
      // Lock the user's row and the sub-administrator role row against concurrent changes.
      const lockedUser = await tx.orm.public.User
        .select('id')
        .where({ id: userId })
        .forUpdate()
        .first()
      if (!lockedUser) throw new RoleManagementError(404, 'User not found.')
      const lockedSubAdminRole = await tx.orm.public.Role
        .select('id')
        .where({ name: RoleName.SUB_ADMIN })
        .forUpdate()
        .first()

      const target = await tx.orm.public.User
        .select('id', 'email')
        .include('roles', (userRole) => userRole.include('role', (role) => role.select('name')))
        .where({ id: userId })
        .first()
      if (!target) throw new RoleManagementError(404, 'User not found.')
      const targetIsMainAdmin = target.email.toLowerCase() === MAIN_ADMIN_EMAIL
        || target.roles.some(({ role }) => role?.name === RoleName.ADMINISTRATOR)
      if (targetIsMainAdmin) {
        throw new RoleManagementError(403, 'The main administrator account is protected.')
      }

      const targetIsSubAdmin = target.roles.some(({ role }) => role?.name === RoleName.SUB_ADMIN)
      if (targetIsSubAdmin && !manager.isMainAdmin) {
        throw new RoleManagementError(403, 'Only the main administrator can change the sub-administrator.')
      }

      if (roles.includes(RoleName.SUB_ADMIN) && lockedSubAdminRole) {
        const currentSubAdmin = await tx.orm.public.UserRole
          .select('userId')
          .where({ roleId: lockedSubAdminRole.id })
          .first()
        if (currentSubAdmin && currentSubAdmin.userId !== userId) {
          throw new RoleManagementError(409, 'A sub-administrator is already assigned. Remove that assignment first.')
        }
      }

      const roleRecords = await tx.orm.public.Role
        .select('id', 'name')
        .where((role) => role.name.in(roles))
        .all()
      if (roleRecords.length !== roles.length) {
        throw new RoleManagementError(400, 'One or more selected roles are not configured.')
      }

      await tx.orm.public.UserRole.where({ userId }).deleteAll()
      if (roleRecords.length) {
        await tx.orm.public.UserRole.createAll(roleRecords.map(role => ({ userId, roleId: role.id })))
      }

      const updated = await tx.orm.public.User
        .select('id', 'name', 'email', 'status', 'mustChangePassword')
        .include('roles', (userRole) => userRole.include('role', (role) => role.select('name')))
        .where({ id: userId })
        .first()
      if (!updated) throw new RoleManagementError(404, 'User not found.')
      return updated
    })

    return response.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        status: user.status,
        mustChangePassword: user.mustChangePassword,
        roles: user.roles.map(({ role }) => role?.name),
      },
    })
  } catch (error) {
    if (error instanceof RoleManagementError) {
      return response.status(error.status).json({ error: error.message })
    }
    throw error
  }
})

roleManagementRouter.put('/users/:id/status', async (request: Request, response: Response) => {
  const manager = await getManager(request, response)
  if (!manager) return

  const userId = parseUserId(Array.isArray(request.params.id) ? '' : request.params.id)
  if (userId === null) return response.status(400).json({ error: 'A valid user ID is required.' })

  const body: unknown = request.body
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return response.status(400).json({ error: 'Choose a valid account status.' })
  }
  const input = body as Record<string, unknown>
  if (Object.keys(input).length !== 1 || !Object.prototype.hasOwnProperty.call(input, 'status')) {
    return response.status(400).json({ error: 'Only the account status can be updated.' })
  }
  const status = input.status
  if (status !== UserStatus.ACTIVE && status !== UserStatus.INACTIVE) {
    return response.status(400).json({ error: 'Choose a valid account status.' })
  }

  const target = await prisma.orm.public.User
    .select('email')
    .include('roles', (userRole) => userRole.include('role', (role) => role.select('name')))
    .where({ id: userId })
    .first()
  if (!target) return response.status(404).json({ error: 'User not found.' })
  const targetIsMainAdmin = target.email.toLowerCase() === MAIN_ADMIN_EMAIL
    || target.roles.some(({ role }) => role?.name === RoleName.ADMINISTRATOR)
  if (targetIsMainAdmin) {
    return response.status(403).json({ error: 'The main administrator account is protected.' })
  }
  if (target.roles.some(({ role }) => role?.name === RoleName.SUB_ADMIN) && !manager.isMainAdmin) {
    return response.status(403).json({ error: 'Only the main administrator can change the sub-administrator.' })
  }
  if (userId === manager.user.id && status === UserStatus.INACTIVE) {
    return response.status(400).json({ error: 'You cannot deactivate your own account.' })
  }

  await prisma.orm.public.User.where({ id: userId }).updateFirst({ status })
  return response.json({ ok: true, status })
})

roleManagementRouter.post('/users/:id/temporary-password', async (request: Request, response: Response) => {
  const manager = await getManager(request, response)
  if (!manager) return

  const userId = parseUserId(Array.isArray(request.params.id) ? '' : request.params.id)
  if (userId === null) return response.status(400).json({ error: 'A valid user ID is required.' })

  const target = await prisma.orm.public.User
    .select('email', 'status')
    .include('roles', (userRole) => userRole.include('role', (role) => role.select('name')))
    .where({ id: userId })
    .first()
  if (!target) return response.status(404).json({ error: 'User not found.' })

  const targetIsMainAdmin = target.email.toLowerCase() === MAIN_ADMIN_EMAIL
    || target.roles.some(({ role }) => role?.name === RoleName.ADMINISTRATOR)
  if (targetIsMainAdmin) {
    return response.status(403).json({ error: 'The main administrator account is protected.' })
  }
  if (target.roles.some(({ role }) => role?.name === RoleName.SUB_ADMIN) && !manager.isMainAdmin) {
    return response.status(403).json({ error: 'Only the main administrator can reset the sub-administrator password.' })
  }
  if (target.status !== UserStatus.ACTIVE) {
    return response.status(409).json({ error: 'Activate this account before issuing a temporary password.' })
  }

  const temporaryPassword = randomBytes(18).toString('base64url')
  await prisma.orm.public.User.where({ id: userId }).updateFirst({
    passwordHash: await bcrypt.hash(temporaryPassword, 12),
    mustChangePassword: true,
  })
  response.setHeader('Cache-Control', 'no-store')
  return response.json({ temporaryPassword })
})
