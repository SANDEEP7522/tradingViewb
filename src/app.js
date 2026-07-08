import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import db from './db/index.js'
import nfoRoutes from './routes/nfoRoutes.js'

dotenv.config()

const app = express()

app.use(cors())
app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', message: 'Backend setup complete' })
})

app.get('/api/health/db', (_req, res) => {
  try {
    const { v } = db.prepare('SELECT sqlite_version() AS v').get()
    res.json({ status: 'ok', db: 'connected', sqlite: v })
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message })
  }
})

app.use('/api/nfo', nfoRoutes)

// 404
app.use((_req, res) => {
  res.status(404).json({ message: 'Route not found' })
})

// central error handler
app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(500).json({ status: 'error', message: err.message })
})

export default app
