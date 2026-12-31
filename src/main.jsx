import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { api } from './api/client'
import Report from './pages/Report'
import List from './pages/List'
import NearbyMap from './pages/NearbyMap'
import Auth from './pages/Auth'
import { t, lang } from './strings'
function App() {
  const [user, setUser] = useState(() => JSON.parse(sessionStorage.getItem('user')))
  const [n, setN] = useState(0), [stats, setStats] = useState(null)
  useEffect(() => { if (user) api('/stats').then(setStats).catch(() => {}) }, [user, n])
  function onLogin(d) {
    sessionStorage.setItem('token', d.token); sessionStorage.setItem('user', JSON.stringify(d.user)); setUser(d.user)
  }
  return <main className={'mx-auto p-4 space-y-4 ' + (user ? 'max-w-md md:max-w-5xl' : 'max-w-md')}>
    <header className="flex justify-between items-center"><h1 className="text-2xl font-bold">FixProof</h1>
      {user && <button onClick={() => { sessionStorage.clear(); setUser(null) }}>{t('Log out')} ({user.name})</button>}</header>
    <select className="in" value={lang} onChange={e => { localStorage.setItem('lang', e.target.value); location.reload() }}><option value="en">English</option><option value="hi">हिन्दी</option><option value="mr">मराठी</option></select>
    {user && stats && <div className="grid grid-cols-3 gap-2 text-center">{[['Total', stats.total], ['Verified', stats.verified], ['Overdue', stats.overdue]].map(([k, v]) => <div key={k} className="card"><b className="text-2xl">{v}</b><p className="text-sm">{t(k)}</p></div>)}</div>}
    {!user ? <Auth onLogin={onLogin} /> : <div className="grid gap-4 md:grid-cols-[380px_1fr] items-start">
      <aside className="min-w-0"><NearbyMap key={user.role} role={user.role} version={n} /></aside>
      <div className="space-y-4 min-w-0">
        {user.role === 'user' && <Report done={() => setN(n + 1)} />}
        <List key={n + user.role} role={user.role} changed={() => api('/stats').then(setStats).catch(() => {})} />
      </div>
    </div>}
  </main>
}
createRoot(document.getElementById('root')).render(<App />)
