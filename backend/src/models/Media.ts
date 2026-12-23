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
  mediaTags?: { tag: { name: string } }[]
}

export const Media = {
  async list() {
    const media = await prisma.media.findMany({
      select: {
        id: true,
        alt: true,
        filename: true,
        mimeType: true,
        size: true,
        folderId: true,
        createdAt: true,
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
        content: record.content,
        folderId: record.folderId,
      },
    })
    return { rows: [toDatabaseShape(media)] }
  },
  async remove(id: string) {
    const media = await prisma.media.findUnique({
      where: { id: Number(id) },
      select: {
        id: true,
        alt: true,
        filename: true,
        mimeType: true,
        size: true,
        folderId: true,
        createdAt: true,
      },
    })
    if (!media) return { rows: [] }
    await prisma.media.delete({ where: { id: media.id } })
    return { rows: [toDatabaseShape(media)] }
  },
  async findFile(id: number) {
    return prisma.media.findUnique({
      where: { id },
      select: { filename: true, mimeType: true, content: true },
    })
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
    ...(mediaTags === undefined ? {} : { tags: mediaTags.map(({ tag }) => tag.name) }),
  }
}
