import { prisma } from '../config/db.js'

type AdminRecord = {
  id: number
  email: string
  password_hash?: string
  created_at?: Date
}

export const Admin = {
  async findByEmail(email: string): Promise<{ rows: AdminRecord[] }> {
    const admin = await prisma.admin.findUnique({ where: { email } })
    return { rows: admin ? [toDatabaseShape(admin)] : [] }
  },
  async create(email: string, passwordHash: string): Promise<{ rows: AdminRecord[] }> {
    const admin = await prisma.admin.create({
      data: { email, passwordHash },
      select: { id: true, email: true },
    })
    return { rows: [admin] }
  },
  async list(): Promise<{ rows: AdminRecord[] }> {
    const admins = await prisma.admin.findMany({
      orderBy: { createdAt: 'desc' },
      select: { id: true, email: true, createdAt: true },
    })
    return { rows: admins.map(toDatabaseShape) }
  },
  async remove(id: string): Promise<{ rows: { id: number }[] }> {
    const result = await prisma.admin.deleteMany({ where: { id: Number(id) } })
    return { rows: result.count ? [{ id: Number(id) }] : [] }
  },
}

function toDatabaseShape({ id, email, passwordHash, createdAt }: {
  id: number
  email: string
  passwordHash?: string
  createdAt?: Date
}): AdminRecord {
  return {
    id,
    email,
    ...(passwordHash === undefined ? {} : { password_hash: passwordHash }),
    ...(createdAt === undefined ? {} : { created_at: createdAt }),
  }
}
