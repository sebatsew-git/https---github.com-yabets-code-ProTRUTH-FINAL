import { orm } from '../config/db.js'

export const Folder = {
  async list() {
    const folders = await orm.Folder.orderBy((f) => f.name.asc()).all()
    return { rows: folders.map(toDatabaseShape) }
  },
  async create(name: string) {
    const folder = await orm.Folder.create({ name })
    return { rows: [toDatabaseShape(folder)] }
  },
  async update(id: string, name: string) {
    const folder = await orm.Folder.where({ id: Number(id) }).updateFirst({ name })
    if (!folder) return { rows: [] }
    return { rows: [toDatabaseShape(folder)] }
  },
  async remove(id: string) {
    const count = await orm.Folder.where({ id: Number(id) }).deleteAndCount()
    return { rows: count ? [{ id: Number(id) }] : [] }
  },
}

function toDatabaseShape(folder: { id: number; name: string; createdAt: Date }) {
  return { id: folder.id, name: folder.name, created_at: folder.createdAt }
}
