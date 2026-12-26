import path from 'node:path'
import { fileURLToPath } from 'node:url'
import express from 'express'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import multer from 'multer'
import type { ErrorRequestHandler } from 'express'
import service from './service.mjs'
import { initializeDatabase } from './config/db.js'
import { authRouter } from './routes/auth.js'
import { adminsRouter } from './routes/admins.js'
import { foldersRouter } from './routes/folders.js'
import { mediaRouter } from './routes/media.js'
import { tagsRouter } from './routes/tags.js'
import { studyAssistantRouter } from './routes/study-assistant.js'
import { uploadsRouter } from './routes/uploads.js'
import { roleManagementRouter } from './routes/role-management.js'
import { catalogRouter } from './routes/catalog.js'

const app = express()
const port = service.port()
// The built frontend is served from the build output, which is what the
// deploy ships.
const frontendDir = fileURLToPath(new URL('../public', import.meta.url))

app.use(cors({ origin: true, credentials: true }))
app.use(express.json({ limit: '36kb' }))
app.use(cookieParser())
app.use('/uploads', express.static(path.resolve(process.cwd(), 'uploads')))
app.use('/api/auth', authRouter)
app.use('/api/admins', adminsRouter)
app.use('/api/folders', foldersRouter)
app.use('/api/media', mediaRouter)
app.use('/api/tags', tagsRouter)
app.use('/api/study-assistant', studyAssistantRouter)
app.use('/api/uploads', uploadsRouter)
app.use('/api/role-management', roleManagementRouter)
app.use('/api/catalog', catalogRouter)
app.use(express.static(frontendDir))
app.use((request, response, next) => {
  if (request.method !== 'GET' || request.path.startsWith('/api/')) return next()
  response.sendFile(path.resolve(frontendDir, 'index.html'), error => {
    if (error) next(error)
  })
})

app.get('/api/health', (request, response) => {
  response.json({
    ok: true,
    postgresFileStorageConfigured: Boolean(process.env.DATABASE_URL),
  })
})

const errorHandler: ErrorRequestHandler = (error, request, response, next) => {
  if (response.headersSent) return next(error)
  if (error instanceof multer.MulterError) {
    const uploadLimit = request.originalUrl.startsWith('/api/uploads') ? '5 MB' : '10 MB'
    const message = error.code === 'LIMIT_FILE_SIZE'
      ? `The file must be no larger than ${uploadLimit}.`
      : error.code === 'LIMIT_UNEXPECTED_FILE'
        ? 'Use the file field to upload one file.'
        : 'The upload request is invalid.'
    return response.status(400).json({ error: message })
  }
  console.error(error)
  response.status(500).json({ error: 'An unexpected server error occurred.' })
}
app.use(errorHandler)

initializeDatabase()
  .catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error)
    console.error('Database initialization failed:', message)
  })
  .finally(() => {
    app.listen(port, '0.0.0.0', () => {
      console.log(`Pro TRUTH LMS API listening on http://0.0.0.0:${port}`)
    })
  })

export default app
