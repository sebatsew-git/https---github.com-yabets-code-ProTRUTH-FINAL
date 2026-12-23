import { prisma } from '../config/db.js'

type MediaRecord = {
  alt: string
  filename: string
  mimeType: string
  size: number
  content: Uint8Array<ArrayBuffer>
  folderId: number | null
}

type MediaRow = {
  id: number
  alt: string
  filename: string
  mimeType: string | null
  size: number | null
  content?: Uint8Array | null
  folderId: number | null
  createdAt: Date
  folder?: { name: string } | null
  mediaTags?: { tag: { name: string } | null }[]
}

export const Media = {
  async list() {
    const media = await prisma.orm.public.Media
      .select('id', 'alt', 'filename', 'mimeType', 'size', 'folderId', 'createdAt')
      .include('folder', (folder) => folder.select('name'))
      .include('mediaTags', (mediaTag) => mediaTag.include('tag', (tag) => tag.select('name')))
      .orderBy((medium) => medium.createdAt.desc())
      .all()
    return { rows: media.map(toDatabaseShape) }
  },
  async create(record: MediaRecord) {
    const media = await prisma.orm.public.Media.create({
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
    const media = await prisma.orm.public.Media
      .select('id', 'alt', 'filename', 'mimeType', 'size', 'folderId', 'createdAt')
      .where({ id: Number(id) })
      .first()
    if (!media) return { rows: [] }
    await prisma.orm.public.Media.where({ id: media.id }).deleteFirst()
    return { rows: [toDatabaseShape(media)] }
  },
  async findFile(id: number) {
    return prisma.orm.public.Media
      .select('filename', 'mimeType', 'content')
      .where({ id })
      .first()
  },
}

function toDatabaseShape({
  mimeType, folderId, createdAt, folder, mediaTags, content, ...media
}: MediaRow) {
  return {
    ...media,
    mime_type: mimeType,
    folder_id: folderId,
    created_at: createdAt,
    ...(folder === undefined ? {} : { folder_name: folder?.name ?? null }),
    ...(mediaTags === undefined ? {} : { tags: mediaTags.map(({ tag }) => tag?.name) }),
  }
}
