import express from 'express'
import { registerMonitoring } from './monitoring.js'
import { fileURLToPath } from 'node:url'
import { registerFeedback } from './feedback.js'
import { registerAssistant } from './assistant.js'
import pg from 'pg'
import { readFileSync } from 'node:fs'

const app = express()
const cloud = Boolean(process.env.RENDER || process.env.PORT)
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 3000 })
pool.on('error', (error) => console.error('PostgreSQL:', error.code ?? error.name))
const spec = JSON.parse(readFileSync(new URL('./openapi.json', import.meta.url), 'utf8'))
const fields = 'id, number, type, "from", "to", interval, accessible, price::float8 AS price'

app.disable('x-powered-by')
registerMonitoring(app, pool)
app.use(express.json({ limit: '16kb' }))
registerFeedback(app, pool)
registerAssistant(app, pool)
app.get('/api/openapi.json', (_req, res) => res.json(spec))

app.get('/api/routes', async (_req, res) => {
  const result = await pool.query('SELECT ' + fields + ' FROM routes ORDER BY id')
  res.json(result.rows)
})

app.get('/api/routes/:id', async (req, res) => {
  const id = Number(req.params.id)
  if (!/^\d+$/.test(req.params.id) || !Number.isInteger(id) || id < 1 || id > 2147483647) {
    return res.status(400).json({ error: 'Некоректний ID маршруту' })
  }
  const { rows } = await pool.query('SELECT ' + fields + ' FROM routes WHERE id = $1', [id])
  if (!rows.length) return res.status(404).json({ error: 'Маршрут не знайдено' })
  res.json(rows[0])
})

app.post('/api/routes', async (req, res) => {
  if (cloud) return res.status(405).set('Allow', 'GET').json({ error: 'Каталог доступний для читання' })
  const { number, type, from, to, interval, accessible, price } = req.body ?? {}
  const names = [number, from, to]
  if (!names.every((value) => typeof value === 'string' && value.trim() && value.trim().length <= 80 && !value.includes('\0')) ||
      !['Автобус', 'Тролейбус'].includes(type) ||
      !Number.isInteger(interval) || interval < 1 || interval > 2147483647 ||
      typeof accessible !== 'boolean' || !Number.isFinite(price) || price < 0 || price > 100000) {
    return res.status(400).json({ error: 'Перевір поля маршруту за специфікацією OpenAPI' })
  }
  const result = await pool.query(
    'INSERT INTO routes (number, type, "from", "to", interval, accessible, price) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING ' + fields,
    [number.trim(), type, from.trim(), to.trim(), interval, accessible, price],
  )
  const route = result.rows[0]
  res.location('/api/routes/' + route.id).status(201).json(route)
})

if (cloud) app.use(express.static(fileURLToPath(new URL('../dist/', import.meta.url))))

app.use((_req, res) => res.status(404).json({ error: 'Адресу не знайдено' }))
app.use((err, _req, res, _next) => {
  if (err.code === '23505') return res.status(409).json({ error: 'Маршрут із таким номером і видом уже існує' })
  if (err.status === 400 || err.status === 413) return res.status(err.status).json({ error: 'Некоректний або завеликий JSON' })
  console.error('Database error:', err.code ?? err.name)
  res.status(500).json({ error: 'Помилка сервера. Перевір підключення до PostgreSQL і виконання schema.sql' })
})

if (cloud) {
  if (!process.env.DATABASE_URL) throw Error('DATABASE_URL is required for deployment')
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    await client.query('SELECT pg_advisory_xact_lock(982105)')
    for (const file of ['schema.sql', 'feedback.sql', 'extra-routes.sql']) {
      await client.query(readFileSync(new URL(file, import.meta.url), 'utf8'))
    }
    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

const port = process.env.PORT || 3001
const host = cloud ? '0.0.0.0' : '127.0.0.1'
app.listen(port, host, (error) => {
  if (error) {
    console.error('Cannot listen:', error.code)
    process.exitCode = 1
    void pool.end()
    return
  }
  console.log('Transport API listening on port', port)
})
