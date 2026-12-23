import { orm, enums } from '../config/db.js'

const RoleName = enums.RoleName.members
const UserStatus = enums.UserStatus.members

export const MAIN_ADMIN_EMAIL = 'admin@protruth.org'

export async function getLearnerAccess(userId: number) {
  const user = await orm.User
    .select('id', 'name', 'email', 'status', 'mustChangePassword')
    .include('roles', (userRoles) => userRoles.include('role', (role) => role
      .select('name')
      .include('permissions', (rolePermissions) => rolePermissions
        .include('permission', (permission) => permission.select('name')))))
    .where({ id: userId })
    .first()

  if (!user || user.status !== UserStatus.ACTIVE) return null

  const isMainAdmin = user.email.toLowerCase() === MAIN_ADMIN_EMAIL
  const roles = user.roles.filter(({ role }) => role!.name !== RoleName.ADMINISTRATOR || isMainAdmin)
  if (roles.length === 0) return null

  const isPlatformAdmin = roles.some(({ role }) =>
    role.name === RoleName.ADMINISTRATOR || role.name === RoleName.SUB_ADMIN)
  const permissionNames = isPlatformAdmin
    ? (await orm.Permission.select('name').all()).map(({ name }) => name)
    : roles.flatMap(({ role }) => role.permissions.map(({ permission }) => permission!.name))

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      mustChangePassword: user.mustChangePassword,
    },
    roles: roles.map(({ role }) => role!.name),
    permissions: [...new Set(permissionNames)].sort(),
  }
}
