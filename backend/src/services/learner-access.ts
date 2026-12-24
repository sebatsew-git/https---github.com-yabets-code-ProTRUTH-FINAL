import { RoleName, UserStatus } from '../prisma/enums.js'
import { prisma } from '../config/db.js'
import { withPrismaRetry } from '../lib/prismaRetry.js'

export const MAIN_ADMIN_EMAIL = 'admin@protruth.org'

export async function getLearnerAccess(userId: number) {
  const user = await withPrismaRetry(() => prisma.orm.public.User
    .select('id', 'name', 'email', 'status', 'mustChangePassword')
    .include('roles', (userRoles) => userRoles.include('role', (role) => role
      .select('name')
      .include('permissions', (rolePermissions) => rolePermissions
        .include('permission', (permission) => permission.select('name')))))
    .first({ id: userId }))

  if (!user || user.status !== UserStatus.ACTIVE) return null

  const isMainAdmin = user.email.toLowerCase() === MAIN_ADMIN_EMAIL
  const roles = user.roles.filter(({ role }) => role!.name !== RoleName.ADMINISTRATOR || isMainAdmin)
  if (roles.length === 0) return null

  const isPlatformAdmin = roles.some(({ role }) =>
    role!.name === RoleName.ADMINISTRATOR || role!.name === RoleName.SUB_ADMIN,
  )
  const permissions = isPlatformAdmin
    ? (await prisma.orm.public.Permission.select('name').all()).map(({ name }) => name)
    : roles.flatMap(({ role }) => role!.permissions.map(({ permission }) => permission!.name))

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      mustChangePassword: user.mustChangePassword,
    },
    roles: roles.map(({ role }) => role!.name),
    permissions: [...new Set(permissions)].sort(),
  }
}
