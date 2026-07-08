import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'
import Database from 'better-sqlite3'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// DB file src/data/ me rakhi jati hai (env se override kar sakte ho)
const DB_PATH = process.env.DB_PATH
  ? path.resolve(process.env.DB_PATH)
  : path.resolve(__dirname, '../data/app.db')

// data folder na ho to bana do
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true })

const db = new Database(DB_PATH)

// sensible defaults for performance + reliability
db.pragma('journal_mode = WAL')
db.pragma('foreign_keys = ON')

console.log(`SQLite connected: ${DB_PATH}`)

export default db
