import { randomBytes } from 'node:crypto'

const lifetime = 30 * 60 * 1000
const sessions = new Map()
const cookieName = 'transport_feedback'

export function registerFeedback(app, pool) {
  function getSession(req, res) {
    const now = Date.now()
    for (const [id, session] of sessions) {
      if (session.expires <= now) sessions.delete(id)
    }

    const cookie = req.headers.cookie?.split(';').map((part) => part.trim())
      .find((part) => part.startsWith(cookieName + '='))
    const id = cookie?.slice(cookieName.length + 1)
    if (sessions.has(id)) return sessions.get(id)
    if (sessions.size >= 1000) {
      res.status(503).json({ error: 'Забагато активних сеансів. Спробуй пізніше.' })
      return null
    }

    const token = randomBytes(32).toString('hex')
    const session = { expires: now + lifetime, submitted: 0, pending: false }
    sessions.set(token, session)
    res.cookie(cookieName, token, {
      httpOnly: true,
      sameSite: 'strict',
      secure: req.secure || process.env.SESSION_COOKIE_SECURE === 'true',
      maxAge: lifetime,
      path: '/api/feedback',
    })
    return session
  }

  app.use('/api/feedback', (_req, res, next) => {
    res.set('Cache-Control', 'no-store')
    next()
  })

  app.get('/api/feedback/session', (req, res) => {
    const session = getSession(req, res)
    if (session) res.json({ submitted: session.submitted })
  })

  app.post('/api/feedback', async (req, res) => {
    if (!req.is('application/json') || req.get('X-Transport-Form') !== 'feedback') {
      return res.status(400).json({ error: 'Очікується JSON-запит із форми сайту.' })
    }

    const { category, message } = req.body ?? {}
    const cleanMessage = typeof message === 'string' ? message.trim() : ''
    if (!['schedule', 'accessibility', 'other'].includes(category) ||
        cleanMessage.length < 10 || cleanMessage.length > 1000 || cleanMessage.includes('\0')) {
      return res.status(400).json({ error: 'Вибери тему та введи повідомлення від 10 до 1000 символів.' })
    }

    const session = getSession(req, res)
    if (!session) return
    if (session.pending || session.submitted >= 5) {
      return res.status(429).json({ error: 'Зачекай завершення запиту або закінчення сеансу.' })
    }

    session.pending = true
    try {
      const { rows } = await pool.query(
        'INSERT INTO public.feedback (category, message) VALUES ($1, $2) RETURNING id',
        [category, cleanMessage],
      )
      session.submitted += 1
      res.status(201).json({ id: rows[0].id, submitted: session.submitted })
    } finally {
      session.pending = false
    }
  })
}

