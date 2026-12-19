import { prisma } from '../config/db.js'

type MediaRecord = {
  alt: string
  filename: string
  mimeType: string
  size: number
  folderId: number | null
}

type MediaRow = {
  id: number
  alt: string
  filename: string
  mimeType: string | null
  size: number | null
  folderId: number | null
  createdAt: Date
  folder?: { name: string } | null
  mediaTags?: { tag: { name: string } }[]
}

export const Media = {
  async list() {
    const media = await prisma.media.findMany({
      include: {
        folder: { select: { name: true } },
        mediaTags: { include: { tag: { select: { name: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    })
    return { rows: media.map(toDatabaseShape) }
  },
  async create(record: MediaRecord) {
    const media = await prisma.media.create({
      data: {
        alt: record.alt,
        filename: record.filename,
        mimeType: record.mimeType,
        size: record.size,
        folderId: record.folderId,
      },
    })
    return { rows: [toDatabaseShape(media)] }
  },
  async remove(id: string) {
    const media = await prisma.media.findUnique({ where: { id: Number(id) } })
    if (!media) return { rows: [] }
    await prisma.media.delete({ where: { id: media.id } })
    return { rows: [toDatabaseShape(media)] }
  },
}

function toDatabaseShape({
  mimeType, folderId, createdAt, folder, mediaTags, ...media
}: MediaRow) {
  return {
    ...media,
    mime_type: mimeType,
    folder_id: folderId,
    created_at: createdAt,
    ...(folder === undefined ? {} : { folder_name: folder?.name ?? null }),
    ...(mediaTags === undefined ? {} : { tags: mediaTags.map(({ tag }) => tag.name) }),
  }
}
