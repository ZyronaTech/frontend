import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api/endpoints'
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
    {items.map(c => <Link key={c.id} to={`/tasks/${c.id}`} className="card block space-y-1">
      <b>{c.category}</b> {c.code}<span className="block text-sm">{c.area}. Due {new Date(c.due_at).toLocaleString()}</span>
      <span className="flex gap-1"><Badge>{c.severity}</Badge><Badge>{c.status}</Badge>{c.overdue && <Badge>Overdue</Badge>}</span></Link>)}
  </div>
}
