import { UserStatus } from '@prisma/client'
import { prisma } from '../config/db.js'

export async function getLearnerAccess(userId: number) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      status: true,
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
  })

  if (!user || user.status !== UserStatus.ACTIVE || user.roles.length === 0) return null

  return {
    user: { id: user.id, name: user.name, email: user.email },
    roles: user.roles.map(({ role }) => role.name),
    permissions: [...new Set(user.roles.flatMap(({ role }) =>
      role.permissions.map(({ permission }) => permission.name),
    ))].sort(),
  }
}
