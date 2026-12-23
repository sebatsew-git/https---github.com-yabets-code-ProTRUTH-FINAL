import { prisma } from '../config/db.js'

export const Tag = {
  async list() {
    const tags = await prisma.orm.public.Tag
      .orderBy((tag) => tag.name.asc())
      .all()
    return { rows: tags.map(toDatabaseShape) }
  },
  async create(name: string) {
    const tag = await prisma.orm.public.Tag.create({ name })
    return { rows: [toDatabaseShape(tag)] }
  },
  async update(id: string, name: string) {
    const tag = await prisma.orm.public.Tag
      .where({ id: Number(id) })
      .updateFirst({ name })
    if (!tag) throw new Error('Tag not found.')
    return { rows: [toDatabaseShape(tag)] }
  },
  async remove(id: string) {
    const count = await prisma.orm.public.Tag.where({ id: Number(id) }).deleteAndCount()
    return { rows: count ? [{ id: Number(id) }] : [] }
  },
}

function toDatabaseShape({ id, name, createdAt }: { id: number; name: string; createdAt: Date }) {
  return { id, name, created_at: createdAt }
}
