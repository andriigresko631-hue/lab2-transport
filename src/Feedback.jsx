import React, { useEffect, useState } from 'react'

const storageKey = 'transport.feedback.category'
const categories = [
  ['schedule', 'Розклад руху'],
  ['accessibility', 'Доступність транспорту'],
  ['other', 'Інше'],
]

function initialCategory() {
  try {
    const saved = localStorage.getItem(storageKey)
    if (categories.some(([id]) => id === saved)) return saved
  } catch {
    // Форма доступна, якщо браузер заблокував локальне сховище.
  }
  return 'schedule'
}

async function request(path, options) {
  const response = await fetch('/api/feedback' + path, { credentials: 'same-origin', ...options })
  const data = await response.json()
  if (!response.ok) throw new Error(data.error || ('HTTP ' + response.status))
  return data
}

export default function Feedback() {
  const [category, setCategory] = useState(initialCategory)
  const [message, setMessage] = useState('')
  const [submitted, setSubmitted] = useState(null)
  const [pending, setPending] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    request('/session', { signal: controller.signal })
      .then((data) => setSubmitted(data.submitted))
      .catch(() => {
        if (!controller.signal.aborted) setError('Не вдалося відкрити сеанс. Перевір, чи працює Express.')
      })
    return () => controller.abort()
  }, [])

  function changeCategory(event) {
    const value = event.target.value
    setCategory(value)
    try { localStorage.setItem(storageKey, value) } catch { /* Налаштування лишається в React. */ }
  }

  async function submit(event) {
    event.preventDefault()
    if (pending) return
    setError('')
    setStatus('')
    setPending(true)
    try {
      const data = await request('', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Transport-Form': 'feedback' },
        body: JSON.stringify({ category, message }),
      })
      setSubmitted(data.submitted)
      setMessage('')
      setStatus('Звернення №' + data.id + ' збережено.')
    } catch (err) {
      setError(err instanceof SyntaxError ? 'Перевір, чи працює сервер Express.' : err.message)
    } finally {
      setPending(false)
    }
  }

  return (
    <section>
      <h2>Зворотний зв’язок</h2>
      <p>Повідом про розклад або доступність транспорту. Не додавай персональні дані.</p>
      <p>Звернень у цьому сеансі: {submitted ?? '—'}</p>
      <form onSubmit={submit}>
        <label>Тема звернення
          <select value={category} onChange={changeCategory} disabled={pending}>
            {categories.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
        <label>Повідомлення
          <textarea required minLength={10} maxLength={1000} rows={5} value={message}
            disabled={pending} onChange={(event) => setMessage(event.target.value)} />
        </label>
        <button type="submit" disabled={pending || submitted === null}>Надіслати звернення</button>
      </form>
      {status && <p role="status">{status}</p>}
      {error && <p role="alert">{error}</p>}
    </section>
  )
}

