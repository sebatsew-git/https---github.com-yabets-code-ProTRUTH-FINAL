import { RoleName, UserStatus } from '../models/enums.js'
import { prisma } from '../config/db.js'
import { withPrismaRetry } from '../lib/prismaRetry.js'

export const MAIN_ADMIN_EMAIL = 'admin@protruth.org'

export async function getLearnerAccess(userId: number) {
  const user = await prisma.orm.public.User
    .select('id', 'name', 'email', 'status', 'mustChangePassword')
    .include('roles', (userRole) => userRole.include('role', (role) => role
      .select('name')
      .include('permissions', (rolePermission) => rolePermission
        .include('permission', (permission) => permission.select('name')))))
    .where({ id: userId })
    .first()
  const user = await withPrismaRetry(() => prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      status: true,
      mustChangePassword: true,
      roles: {
        select: {
          role: {
            select: {
              name: true,
              permissions: { select: { permission: { select: { name: true } } } },
            },
          },
        },
      },
    },
  }))

  if (!user || user.status !== UserStatus.ACTIVE) return null

  const isMainAdmin = user.email.toLowerCase() === MAIN_ADMIN_EMAIL
  const roles = user.roles.filter(({ role }) => role?.name !== RoleName.ADMINISTRATOR || isMainAdmin)
  if (roles.length === 0) return null

  const isPlatformAdmin = roles.some(({ role }) =>
    role?.name === RoleName.ADMINISTRATOR || role?.name === RoleName.SUB_ADMIN,
  )
  const permissions = isPlatformAdmin
    ? (await prisma.orm.public.Permission.select('name').all()).map(({ name }) => name)
    : roles.flatMap(({ role }) => role?.permissions.map(({ permission }) => permission?.name))

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      mustChangePassword: user.mustChangePassword,
    },
    roles: roles.map(({ role }) => role?.name),
    permissions: [...new Set(permissions)].sort(),
  }
}
