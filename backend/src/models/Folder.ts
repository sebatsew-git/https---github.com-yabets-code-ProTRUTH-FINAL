import { prisma } from '../config/db.js'

export const Folder = {
  async list() {
    const folders = await prisma.orm.public.Folder
      .orderBy((folder) => folder.name.asc())
      .all()
    return { rows: folders.map(toDatabaseShape) }
  },
  async create(name: string) {
    const folder = await prisma.orm.public.Folder.create({ name })
    return { rows: [toDatabaseShape(folder)] }
  },
  async update(id: string, name: string) {
    const folder = await prisma.orm.public.Folder
      .where({ id: Number(id) })
      .updateFirst({ name })
    if (!folder) throw new Error('Folder not found.')
    return { rows: [toDatabaseShape(folder)] }
  },
  async remove(id: string) {
    const count = await prisma.orm.public.Folder.where({ id: Number(id) }).deleteAndCount()
    return { rows: count ? [{ id: Number(id) }] : [] }
  },
}

function toDatabaseShape({ id, name, createdAt }: { id: number; name: string; createdAt: Date }) {
  return { id, name, created_at: createdAt }
}
