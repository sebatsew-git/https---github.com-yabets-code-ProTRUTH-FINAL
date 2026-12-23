import { RoleName, UserStatus } from '@prisma/client'
import { prisma } from '../config/db.js'
import { withPrismaRetry } from '../lib/prismaRetry.js'

export const MAIN_ADMIN_EMAIL = 'admin@protruth.org'

export async function getLearnerAccess(userId: number) {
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
  const roles = user.roles.filter(({ role }) => role.name !== RoleName.ADMINISTRATOR || isMainAdmin)
  if (roles.length === 0) return null

  const isPlatformAdmin = roles.some(({ role }) =>
    role.name === RoleName.ADMINISTRATOR || role.name === RoleName.SUB_ADMIN,
  )
  const permissions = isPlatformAdmin
    ? (await prisma.permission.findMany({ select: { name: true } })).map(({ name }) => name)
    : roles.flatMap(({ role }) => role.permissions.map(({ permission }) => permission.name))

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      mustChangePassword: user.mustChangePassword,
    },
    roles: roles.map(({ role }) => role.name),
    permissions: [...new Set(permissions)].sort(),
  }
}
