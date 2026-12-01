import { performance } from 'node:perf_hooks'

export function registerMonitoring(app, pool) {
  let total = 0
  let failures = 0
  let duration = 0
  app.use('/api', (req, res, next) => {
    if (req.path === '/health' || req.path === '/metrics') return next()
    const start = performance.now()
    res.once('finish', () => {
      total += 1
      if (res.statusCode >= 500) failures += 1
      duration += performance.now() - start
    })
    next()
  })
  app.get('/api/health', async (_req, res) => {
    res.set('Cache-Control', 'no-store')
    try {
      await pool.query('SELECT 1')
      res.json({ status: 'ok', database: 'up' })
    } catch {
      res.status(503).json({ status: 'unavailable', database: 'down' })
    }
  })
  app.get('/api/metrics', (_req, res) => {
    res.set('Cache-Control', 'no-store').json({
      requests: total,
      serverErrors: failures,
      averageResponseMs: total ? Number((duration / total).toFixed(2)) : 0,
      uptimeSeconds: Math.floor(process.uptime()),
    })
  })
}
