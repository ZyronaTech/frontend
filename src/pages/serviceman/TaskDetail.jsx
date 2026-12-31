import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { api } from '../../api/endpoints'
import Badge from '../../components/Badges'
import Loader from '../../components/Loader'
import ErrorBox from '../../components/ErrorBox'
import ProofView from '../../components/ProofView'
import LiveCamera from '../../components/LiveCamera'

export default function TaskDetail() {
  const { id } = useParams()
  const [c, setC] = useState(), [busy, setBusy] = useState(false), [error, setError] = useState('')
  useEffect(() => { api.complaint(id).then(r => setC(r.complaint)).catch(e => setError(e.message)) }, [id])
  const run = async fn => { setBusy(true); setError(''); try { setC((await fn()).complaint) } catch (e) { setError(e.message) } setBusy(false) }
  const send = (file, live) => run(async () => {
    const body = new FormData(); body.append('after_photo', file)
    if (live) {
      const [{ token }, p] = await Promise.all([api.captureToken(id), new Promise((ok, no) => navigator.geolocation.getCurrentPosition(ok, () => no(new Error('Allow location access and capture again')), { timeout: 10000 }))])
      Object.entries({ token, lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy }).forEach(([k, v]) => body.append(k, v))
    }
    return api.verify(id, body)
  })
  if (!c) return error ? <ErrorBox message={error} /> : <Loader />
  return <div className="mx-auto max-w-xl space-y-3">
    <h1 className="text-2xl font-bold text-gov">{c.category} {c.code}</h1>
    <div className="flex gap-1"><Badge>{c.severity}</Badge><Badge>{c.status}</Badge></div>
    <ProofView before={c.before_photo} after={c.after_photo} />
    <p className="card">{c.description}<span className="block text-sm">{c.area}. Due {new Date(c.due_at).toLocaleString()}</span>
      <a className="font-semibold text-brand underline" target="_blank" rel="noreferrer" href={`https://www.google.com/maps?q=${encodeURIComponent(c.lat !== '' ? `${c.lat},${c.lng}` : c.area)}`}>Open map</a></p>
    <ErrorBox message={error} />
    {c.status === 'Assigned' && <button className="btn w-full" disabled={busy} onClick={() => run(() => api.start(c.id))}>Start work</button>}
    {c.status === 'In Progress' && (busy ? <p role="status">Checking photo…</p> : <LiveCamera onPhoto={send} />)}
    {c.verdict && <p className="card text-xl font-bold">{c.verdict}<span className="block text-base font-normal">{c.reason}</span></p>}
  </div>
}
