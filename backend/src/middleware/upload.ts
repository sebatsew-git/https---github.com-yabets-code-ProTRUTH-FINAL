import multer from 'multer'
import path from 'path'

export const upload = multer({
  dest: path.resolve(process.cwd(), 'uploads'),
  limits: { fileSize: 10 * 1024 * 1024 },
})

export const inMemoryUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 1, fieldSize: 256 },
})
