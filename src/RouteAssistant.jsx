import React, { useState } from 'react'

export default function RouteAssistant() {
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  async function ask(event) {
    event.preventDefault()
    if (pending) return
    setPending(true)
    setError('')
    setAnswer('')
    try {
      const response = await fetch('/api/route-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Transport-Form': 'route-assistant' },
        body: JSON.stringify({ question }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok || typeof data.answer !== 'string') {
        throw new Error(data.error || 'Не вдалося отримати відповідь. Перевір, чи запущено Express.')
      }
      setAnswer(data.answer)
    } catch (err) {
      setError(err.message)
    } finally {
      setPending(false)
    }
  }

  return (
    <section>
      <h2>Помічник з маршрутів</h2>
      <p>Запитай про кінцеві зупинки, вартість або доступність транспорту. Запит передається до Gemini.</p>
      <form onSubmit={ask}>
        <label>Запит про маршрут
          <textarea value={question} onChange={(event) => setQuestion(event.target.value)}
            required minLength={3} maxLength={500} rows={4} disabled={pending}
            placeholder="Які маршрути ведуть із Вокзалу до Каскаду?" />
        </label>
        <button type="submit" disabled={pending || question.trim().length < 3}>
          {pending ? 'Шукаю відповідь…' : 'Запитати'}
        </button>
      </form>
      {error && <p role="alert">{error}</p>}
      {answer && <article role="status" style={{ whiteSpace: 'pre-wrap' }}>{answer}</article>}
    </section>
  )
}
