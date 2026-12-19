import { prisma } from '../config/db.js'

export const Tag = {
  async list() {
    const tags = await prisma.tag.findMany({ orderBy: { name: 'asc' } })
    return { rows: tags.map(toDatabaseShape) }
  },
  async create(name: string) {
    const tag = await prisma.tag.create({ data: { name } })
    return { rows: [toDatabaseShape(tag)] }
  },
  async update(id: string, name: string) {
    const tag = await prisma.tag.update({
      where: { id: Number(id) },
      data: { name },
    })
    return { rows: [toDatabaseShape(tag)] }
  },
  async remove(id: string) {
    const result = await prisma.tag.deleteMany({ where: { id: Number(id) } })
    return { rows: result.count ? [{ id: Number(id) }] : [] }
  },
}

function toDatabaseShape({ id, name, createdAt }: { id: number; name: string; createdAt: Date }) {
  return { id, name, created_at: createdAt }
}
