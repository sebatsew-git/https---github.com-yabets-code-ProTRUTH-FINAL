import { orm } from '../config/db.js'

type AdminRecord = {
  id: number
  email: string
  password_hash?: string
  created_at?: Date
}

export const Admin = {
  async findByEmail(email: string): Promise<{ rows: AdminRecord[] }> {
    const admin = await orm.Admin.where((a) => a.email.eq(email)).first()
    return { rows: admin ? [toDatabaseShape(admin)] : [] }
  },
  async create(email: string, passwordHash: string): Promise<{ rows: AdminRecord[] }> {
    const admin = await orm.Admin.select('id', 'email').create({ email, passwordHash })
    return { rows: [admin] }
  },
  async list(): Promise<{ rows: AdminRecord[] }> {
    const admins = await orm.Admin
      .select('id', 'email', 'createdAt')
      .orderBy((a) => a.createdAt.desc())
      .all()
    return { rows: admins.map(toDatabaseShape) }
  },
  async remove(id: string): Promise<{ rows: { id: number }[] }> {
    const count = await orm.Admin.where({ id: Number(id) }).deleteAndCount()
    return { rows: count ? [{ id: Number(id) }] : [] }
  },
}

function toDatabaseShape(admin: {
  id: number
  email: string
  passwordHash?: string | null
  createdAt?: Date | null
}): AdminRecord {
  return {
    id: admin.id,
    email: admin.email,
    ...(admin.passwordHash === undefined || admin.passwordHash === null
      ? {}
      : { password_hash: admin.passwordHash }),
    ...(admin.createdAt === undefined || admin.createdAt === null
      ? {}
      : { created_at: admin.createdAt }),
  }
}
