import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { collection, onSnapshot } from 'firebase/firestore'
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth'
import { db, auth, google } from './firebase.js'
import demo from '../routes.json'
import Feedback from './Feedback.jsx'
import RouteAssistant from './RouteAssistant.jsx'
import './style.css'

const pageSize = 3
const useApi = import.meta.env.VITE_ROUTE_SOURCE === 'api'

function Profile() {
  const [user, setUser] = useState(null)
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  useEffect(() => auth ? onAuthStateChanged(auth, setUser) : undefined, [])

  async function changeSession() {
    setPending(true)
    setError('')
    try {
      if (user) await signOut(auth)
      else await signInWithPopup(auth, google)
    } catch (err) {
      setError('Не вдалося змінити сеанс: ' + err.code)
    } finally {
      setPending(false)
    }
  }

  return (
    <section>
      <h2>Профіль</h2>
      {!auth ? <p>Для входу підключи Firebase.</p> : (
        <>
          {user && <p>{user.displayName} · {user.email}</p>}
          <button disabled={pending} onClick={changeSession}>{user ? 'Вийти' : 'Увійти через Google'}</button>
          {error && <p role="alert">{error}</p>}
        </>
      )}
    </section>
  )
}

function RouteCard({ route, saved, onToggle }) {
  return (
    <article>
      <p className="route-type">{route.type} №{route.number}</p>
      <h3>{route.from} → {route.to}</h3>
      <p>Інтервал руху · {route.interval} хв</p>
      <p>Вартість проїзду: {Number.isFinite(route.price) ? route.price + " грн" : "не вказано"}</p>
      <p>{route.accessible ? 'Низькопідлоговий транспорт' : 'Звичайна підлога'}</p>
      <button aria-pressed={saved} onClick={onToggle}>{saved ? 'Прибрати з обраного' : 'Додати в обране'}</button>
    </article>
  )
}

function App() {
  const [routes, setRoutes] = useState(useApi || db ? [] : demo.map((route) => ({ ...route, id: route.number })))
  const [loading, setLoading] = useState(useApi || Boolean(db))
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [type, setType] = useState('')
  const [accessible, setAccessible] = useState(false)
  const [page, setPage] = useState(1)
  const [view, setView] = useState('catalog')
  const [favorites, setFavorites] = useState([])

  useEffect(() => {
    if (useApi) {
      const controller = new AbortController()
      async function loadRoutes() {
        try {
          const response = await fetch('/api/routes', { signal: controller.signal })
          if (!response.ok) throw new Error('HTTP ' + response.status)
          setRoutes(await response.json())
        } catch (error) {
          if (!controller.signal.aborted) setError(error.message)
        } finally {
          if (!controller.signal.aborted) setLoading(false)
        }
      }
      void loadRoutes()
      return () => controller.abort()
    }
    if (!db) return
    return onSnapshot(collection(db, 'routes'), (snapshot) => {
      setRoutes(snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id })))
      setLoading(false)
    }, (err) => {
      setError(err.message)
      setLoading(false)
    })
  }, [])

  function toggleFavorite(id) {
    setFavorites((ids) => ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id])
  }

  const query = search.trim().toLocaleLowerCase('uk')
  const filtered = routes.filter((route) =>
    (!type || route.type === type) &&
    (!accessible || route.accessible) &&
    [route.number, route.from, route.to].some((value) => String(value).toLocaleLowerCase('uk').includes(query)),
  )
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, pages)
  const shown = view === 'favorites'
    ? routes.filter((route) => favorites.includes(route.id))
    : filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  return (
    <main>
      <header>
        <p>Лабораторна 2</p>
        <h1>Громадський транспорт міста</h1>
        <p>{useApi ? 'Джерело даних · REST API / PostgreSQL' : db ? 'Джерело даних · Cloud Firestore' : 'Демонстраційні маршрути'}</p>
      </header>
      <nav aria-label="Розділи">
        {[['catalog', 'Маршрути'], ['favorites', 'Обране'], ['profile', 'Профіль'], ['feedback', 'Зворотний зв’язок'], ['assistant', 'Помічник']].map(([id, label]) =>
          <button key={id} aria-pressed={view === id} onClick={() => setView(id)}>{label}</button>,
        )}
      </nav>
      {view === 'profile' ? <Profile /> : view === 'feedback' ? <Feedback /> : view === 'assistant' ? <RouteAssistant /> : (
        <section>
          <h2>{view === 'catalog' ? 'Каталог маршрутів' : 'Обрані маршрути'}</h2>
          {view === 'catalog' && (
            <div className="filters">
              <label>Маршрут або зупинка
                <input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1) }} />
              </label>
              <label>Вид транспорту
                <select value={type} onChange={(event) => { setType(event.target.value); setPage(1) }}>
                  <option value="">Усі види</option><option>Автобус</option><option>Тролейбус</option>
                </select>
              </label>
              <label className="checkbox">
                <input type="checkbox" checked={accessible} onChange={(event) => { setAccessible(event.target.checked); setPage(1) }} />
                Лише низькопідлогові
              </label>
            </div>
          )}
          {loading && <p role="status">Завантаження маршрутів…</p>}
          {error && <p role="alert">Помилка завантаження маршрутів: {error}</p>}
          {!loading && !error && (
            <>
              {shown.length ? <div className="grid">{shown.map((route) =>
                <RouteCard key={route.id} route={route} saved={favorites.includes(route.id)} onToggle={() => toggleFavorite(route.id)} />,
              )}</div> : <p>{view === 'favorites' ? 'Обраних маршрутів поки немає.' : 'Маршрутів не знайдено.'}</p>}
              {view === 'catalog' && pages > 1 && (
                <div className="pages">
                  <button disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>Попередня</button>
                  <span>{currentPage} / {pages}</span>
                  <button disabled={currentPage === pages} onClick={() => setPage(currentPage + 1)}>Наступна</button>
                </div>
              )}
            </>
          )}
        </section>
      )}
    </main>
  )
}

createRoot(document.getElementById('root')).render(<App />)


