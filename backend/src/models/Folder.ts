import { prisma } from '../config/db.js'

export const Folder = {
  async list() {
    const folders = await prisma.folder.findMany({ orderBy: { name: 'asc' } })
    return { rows: folders.map(toDatabaseShape) }
  },
  async create(name: string) {
    const folder = await prisma.folder.create({ data: { name } })
    return { rows: [toDatabaseShape(folder)] }
  },
  async update(id: string, name: string) {
    const folder = await prisma.folder.update({
      where: { id: Number(id) },
      data: { name },
    })
    return { rows: [toDatabaseShape(folder)] }
  },
  async remove(id: string) {
    const result = await prisma.folder.deleteMany({ where: { id: Number(id) } })
    return { rows: result.count ? [{ id: Number(id) }] : [] }
  },
}

function toDatabaseShape({ id, name, createdAt }: { id: number; name: string; createdAt: Date }) {
  return { id, name, created_at: createdAt }
}
