import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api/endpoints'
import { photoUrl } from '../../api/client'
import Badge from '../../components/Badges'
import Loader from '../../components/Loader'
import ErrorBox from '../../components/ErrorBox'

export default function Tasks() {
  const [items, setItems] = useState(), [error, setError] = useState('')
  useEffect(() => { api.myTasks().then(r => setItems(r.items)).catch(e => setError(e.message)) }, [])
  if (!items) return error ? <ErrorBox message={error} /> : <Loader />
  return <div className="mx-auto max-w-xl space-y-3">
    <h1 className="text-2xl font-bold text-gov">My tasks</h1>
    {!items.length && <p>No tasks assigned.</p>}
    {items.map(c => <article key={c.id} className="card space-y-3">
      <Link to={`/tasks/${c.id}`} className="flex gap-3">
        {c.before_photo && <img src={photoUrl(c.before_photo)} alt="" className="size-20 shrink-0 rounded-lg object-cover" />}
        <span className="space-y-1"><b className="block">{c.category}</b><span className="block text-sm">{c.code}, {c.area}</span><span className="block text-sm">Due {new Date(c.due_at).toLocaleString('en-IN')}</span>
          <span className="flex flex-wrap gap-1"><Badge>{c.severity}</Badge><Badge>{c.status}</Badge>{c.overdue && <Badge>Overdue</Badge>}</span></span></Link>
      <div className="grid grid-cols-2 gap-2 text-center">
        <Link to={`/tasks/${c.id}`} className="btn">Open task</Link>
        {c.lat !== '' && <a className="btn" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/dir/?api=1&destination=${c.lat},${c.lng}`}>Get directions</a>}
      </div></article>)}
  </div>
}
