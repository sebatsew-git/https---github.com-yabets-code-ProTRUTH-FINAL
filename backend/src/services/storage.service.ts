import { randomUUID } from 'node:crypto'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { FileUploadPurpose } from '@prisma/client'

export class FileStorageError extends Error {
  constructor(
    readonly publicMessage: string,
    options?: ErrorOptions,
  ) {
    super(publicMessage, options)
    this.name = 'FileStorageError'
  }
}

let client: SupabaseClient | undefined
let activeUrl: string | undefined
let activeKey: string | undefined

function getStorageConfig() {
  const url = process.env.SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  const bucket = process.env.SUPABASE_STORAGE_BUCKET
  if (!url || !serviceKey || !bucket) {
    throw new FileStorageError('Cloud file storage is not configured on this server.')
  }

  try {
    const parsedUrl = new URL(url)
    if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') throw new Error()
  } catch (cause) {
    throw new FileStorageError('Cloud file storage configuration is invalid.', { cause })
  }

  return { url, serviceKey, bucket }
}

function getStorageClient(url: string, serviceKey: string): SupabaseClient {
  if (!client || activeUrl !== url || activeKey !== serviceKey) {
    client = createClient(url, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    })
    activeUrl = url
    activeKey = serviceKey
  }
  return client
}

const extensionByMimeType: Record<string, string> = {
  'application/pdf': '.pdf',
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
}

export const StorageService = {
  async uploadFile(file: Express.Multer.File, purpose: FileUploadPurpose, userId: number): Promise<string> {
    const { url, serviceKey, bucket } = getStorageConfig()
    const extension = extensionByMimeType[file.mimetype]
    if (!extension) throw new FileStorageError('This file type is not supported.')

    const storageKey = `${purpose.toLowerCase()}/${userId}/${randomUUID()}${extension}`
    const { data, error } = await getStorageClient(url, serviceKey)
      .storage.from(bucket)
      .upload(storageKey, file.buffer, {
        contentType: file.mimetype,
        upsert: false,
      })

    if (error) {
      throw new FileStorageError('The file could not be uploaded to cloud storage.', { cause: error })
    }
    return data.path
  },

  async createSignedDownloadUrl(storageKey: string): Promise<{ url: string; expiresIn: number }> {
    const { url, serviceKey, bucket } = getStorageConfig()
    const expiresIn = 5 * 60
    const { data, error } = await getStorageClient(url, serviceKey)
      .storage.from(bucket)
      .createSignedUrl(storageKey, expiresIn)

    if (error) {
      throw new FileStorageError('A temporary download link could not be created.', { cause: error })
    }
    return { url: data.signedUrl, expiresIn }
  },

  async deleteFile(storageKey: string): Promise<void> {
    const { url, serviceKey, bucket } = getStorageConfig()
    const { error } = await getStorageClient(url, serviceKey)
      .storage.from(bucket)
      .remove([storageKey])

    if (error) {
      throw new FileStorageError('The file could not be removed from cloud storage.', { cause: error })
    }
  },
}
