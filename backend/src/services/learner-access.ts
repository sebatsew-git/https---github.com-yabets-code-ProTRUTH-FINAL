import { db } from '../config/db.js'
import { RoleName, UserStatus } from '../config/enums.js'

export const MAIN_ADMIN_EMAIL = 'admin@protruth.org'

export async function getLearnerAccess(userId: number) {
  const user = await db.orm.public.User
    .select('id', 'name', 'email', 'status', 'mustChangePassword')
    .include('roles', (roles) => roles
      .include('role', (role) => role
        .include('permissions', (rolePermissions) => rolePermissions
          .include('permission', (permission) => permission.select('name')))))
    .first({ id: userId })

  if (!user || user.status !== UserStatus.ACTIVE) return null

  const isMainAdmin = user.email.toLowerCase() === MAIN_ADMIN_EMAIL
  const roles = user.roles.filter(({ role }) => role!.name !== RoleName.ADMINISTRATOR || isMainAdmin)
  if (roles.length === 0) return null

  const isPlatformAdmin = roles.some(({ role }) =>
    role!.name === RoleName.ADMINISTRATOR || role!.name === RoleName.SUB_ADMIN,
  )
  const permissions = isPlatformAdmin
    ? (await db.orm.public.Permission.select('name').all()).map(({ name }) => name)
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
