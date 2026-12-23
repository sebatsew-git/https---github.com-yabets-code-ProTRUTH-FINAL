import { orm } from '../config/db.js'

export const Tag = {
  async list() {
    const tags = await orm.Tag.orderBy((t) => t.name.asc()).all()
    return { rows: tags.map(toDatabaseShape) }
  },
  async create(name: string) {
    const tag = await orm.Tag.create({ name })
    return { rows: [toDatabaseShape(tag)] }
  },
  async update(id: string, name: string) {
    const tag = await orm.Tag.where({ id: Number(id) }).updateFirst({ name })
    if (!tag) return { rows: [] }
    return { rows: [toDatabaseShape(tag)] }
  },
  async remove(id: string) {
    const count = await orm.Tag.where({ id: Number(id) }).deleteAndCount()
    return { rows: count ? [{ id: Number(id) }] : [] }
  },
}

function toDatabaseShape(tag: { id: number; name: string; createdAt: Date }) {
  return { id: tag.id, name: tag.name, created_at: tag.createdAt }
}
