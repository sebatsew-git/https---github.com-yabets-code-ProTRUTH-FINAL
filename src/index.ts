import express from 'express'
import app from '../backend/src/index.js'

// The root entrypoint lets Vercel detect the Express app while keeping its
// routers and middleware in the backend package.
void express
export default app
