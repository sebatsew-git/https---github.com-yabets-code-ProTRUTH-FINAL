import { orm } from '../config/db.js'

type MediaRecord = {
  alt: string
  filename: string
  mimeType: string
  size: number
  content: Uint8Array<ArrayBuffer>
  folderId: number | null
}

export const Media = {
  async list() {
    const media = await orm.Media
      .select('id', 'alt', 'filename', 'mimeType', 'size', 'folderId', 'createdAt')
      .include('folder', (folder) => folder.select('name'))
      .include('mediaTags', (mediaTags) => mediaTags.include('tag', (tag) => tag.select('name')))
      .orderBy((m) => m.createdAt.desc())
      .all()
    return { rows: media.map((media) => ({
      ...media,
      mime_type: media.mimeType,
      folder_id: media.folderId,
      created_at: media.createdAt,
      folder_name: media.folder?.name ?? null,
      tags: (media.mediaTags ?? []).map(({ tag }) => tag?.name).filter((name): name is string => name !== null && name !== undefined),
    })) }
  },
  async create(record: MediaRecord) {
    const media = await orm.Media.create({
      alt: record.alt,
      filename: record.filename,
      mimeType: record.mimeType,
      size: record.size,
      content: record.content,
      folderId: record.folderId,
    })
    return { rows: [toDatabaseShape(media)] }
  },
  async remove(id: string) {
    const media = await orm.Media
      .select('id', 'alt', 'filename', 'mimeType', 'size', 'folderId', 'createdAt')
      .where({ id: Number(id) })
      .first()
    if (!media) return { rows: [] }
    await orm.Media.where({ id: media.id }).deleteFirst()
    return { rows: [{
      ...media,
      mime_type: media.mimeType,
      folder_id: media.folderId,
      created_at: media.createdAt,
    }] }
  },
  async findFile(id: number) {
    return orm.Media.select('filename', 'mimeType', 'content').where({ id }).first()
  },
}

function toDatabaseShape(media: {
  id: number
  alt: string
  filename: string
  mimeType: string | null
  size: number | null
  folderId: number | null
  createdAt: Date
}) {
  return {
    ...media,
    mime_type: media.mimeType,
    folder_id: media.folderId,
    created_at: media.createdAt,
  }
}
