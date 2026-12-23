import { db, isUniqueViolation } from '../config/db.js'

type AdminRecord = {
  id: number
  email: string
  password_hash?: string
  created_at?: Date
}

export const Admin = {
  async findByEmail(email: string): Promise<{ rows: AdminRecord[] }> {
    const admin = await db.orm.public.Admin.where({ email }).first()
    return { rows: admin ? [toDatabaseShape(admin)] : [] }
  },
  async create(email: string, passwordHash: string): Promise<{ rows: AdminRecord[] }> {
    const admin = await db.orm.public.Admin
      .select('id', 'email')
      .create({ email, passwordHash })
    return { rows: [admin] }
  },
  async list(): Promise<{ rows: AdminRecord[] }> {
    const admins = await db.orm.public.Admin
      .select('id', 'email', 'createdAt')
      .orderBy((admin) => admin.createdAt.desc())
      .all()
    return { rows: admins.map(toDatabaseShape) }
  },
  async remove(id: string): Promise<{ rows: { id: number }[] }> {
    const count = await db.orm.public.Admin.where({ id: Number(id) }).deleteAndCount()
    return { rows: count ? [{ id: Number(id) }] : [] }
  },
}

export { isUniqueViolation }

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
