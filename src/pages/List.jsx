import { useEffect, useState } from 'react'
import { api, gps, asset } from '../api/client'
import Admin from './Admin'
import LiveCamera from '../LiveCamera'
import { t } from '../strings'
const color = { High: 'bg-red-100 text-red-700', Medium: 'bg-amber-100 text-amber-800', Low: 'bg-green-100 text-green-700' }
export default function List({ role, changed }) {
  const [deps, setDeps] = useState([]), [filter, setFilter] = useState('')
  const [items, setItems] = useState(null), [men, setMen] = useState([]), [err, setErr] = useState('')
  const load = () => api(role === 'serviceman' ? '/my-tasks' : '/complaints').then(d => { setItems(d.items); changed?.() }).catch(e => setErr(e.message))
  const loadAdmin = () => Promise.all([api('/departments'), api('/servicemen')])
    .then(([d, s]) => { setDeps(d.items); setMen(s.items); return load() }).catch(e => setErr(e.message))
  useEffect(() => { role === 'admin' ? loadAdmin() : load() }, [])
  const shown = items?.filter(c => !filter || c.department === filter)
  return <section className="space-y-3">
    {role === 'admin' && <Admin departments={deps} staff={men} reload={loadAdmin} />}
    <div className="flex justify-between"><h2 className="font-bold">{t(role === 'serviceman' ? 'My tasks' : 'Complaints')}</h2><button onClick={role === 'admin' ? loadAdmin : load}>{t('Refresh')}</button></div>
    <p className="text-red-600">{err}</p>
    {role === 'admin' && <select className="in" value={filter} onChange={e => setFilter(e.target.value)}><option value="">{t('All departments')}</option>{deps.filter(d => d.active).map(d => <option key={d.id}>{d.name}</option>)}</select>}
    {shown?.length === 0 && <p>{t('Nothing here yet.')}</p>}
    {shown?.map(c => <Card key={c.id} c={c} role={role} men={men} deps={deps} load={load} />)}
  </section>
}
function Card({ c, role, men, deps, load }) {
  const [dep, setDep] = useState(c.department)
  const open = ['Pending', 'Assigned'].includes(c.status), team = men.filter(m => m.department === c.department)
  const [busy, setBusy] = useState(false), [msg, setMsg] = useState(''), [reason, setReason] = useState(''), [tl, setTl] = useState(null)
  async function act(path, body) {
    setBusy(true); setMsg('')
    try { await api(`/complaints/${c.id}/${path}`, typeof body === 'function' ? await body() : body); await load() } catch (x) { setMsg(x.message) }
    setBusy(false)
  }
  const upload = (p, token) => act('verify', async () => { const g = await gps(), fd = new FormData(); Object.entries({ token, lat: g.latitude, lng: g.longitude, accuracy: g.accuracy }).forEach(e => fd.append(...e)); fd.append('after_photo', p, 'after.jpg'); return fd })
  const why = <input className="in" placeholder={t('Reason')} value={reason} onChange={e => setReason(e.target.value)} />
  return <article className="card space-y-2">
    <div className="flex justify-between"><b>{c.code}: {t(c.category)}</b><span className={'rounded px-2 ' + color[c.severity]}>{t(c.severity)}</span></div>
    <p>{t(c.status)} · 👍 {c.upvotes}{' '}{c.overdue && ' (overdue)'}</p>
    <p className="text-sm">{c.description}</p>
    <div className="text-sm border rounded-lg p-2">
      <p>📍 {c.area} <span className="opacity-60">({c.lat.toFixed(5)}, {c.lng.toFixed(5)})</span></p>
      <p>{t('Reported by')}: {c.reporter?.name} · <a className="underline" href={`tel:${c.reporter?.mobile}`}>{c.reporter?.mobile}</a> · {new Date(c.created_at).toLocaleString()}</p>
      {c.assignee
        ? <p>{t('Assigned to')}: <b>{c.assignee.name}</b> · <a className="underline" href={`tel:${c.assignee.mobile}`}>{c.assignee.mobile}</a> · {c.assignee.email}</p>
        : <p>{t('Waiting for staff in this department')}</p>}
    </div>
    <div className="grid grid-cols-2 gap-2">{[c.before_photo, c.after_photo].map((s, i) => s && <figure key={i}><img src={asset(s)} alt="" className="rounded-lg" /><figcaption>{i ? 'After' : 'Before'}</figcaption></figure>)}</div>
    {c.verdict && <p><b>{c.verdict}.</b> {c.reason}</p>}
    <p className="text-sm">Due {new Date(c.due_at).toLocaleString()} · <a className="underline" target="_blank" href={`https://maps.google.com/?q=${c.lat},${c.lng}`}>Open map</a></p>
    <p className="text-sm">{t('Department')}: <b>{c.department}</b> {c.department_confirmed ? '✓' : `(${t('waiting for admin to confirm')})`}</p>
    {role === 'admin' && open && <div className="border rounded-lg p-2 space-y-2">
      {!c.department_confirmed && <p className="text-sm">{t('Suggested department')}: <b>{c.ai_department || c.department}</b></p>}
      <div className="flex gap-2"><select className="in" value={dep} onChange={e => setDep(e.target.value)}>{deps.filter(d => d.active).map(d => <option key={d.id}>{d.name}</option>)}</select>
        <button className="btn" disabled={busy || (c.department_confirmed && dep === c.department)} onClick={() => act('department', { department: dep })}>{t('Confirm')}</button></div>
      {c.department_confirmed && (team.length
        ? <select className="in" value="" disabled={busy} onChange={e => act('assign', { serviceman_id: +e.target.value })}><option value="">{t('Assign to…')}</option>{team.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}</select>
        : <p className="text-sm text-red-600">{t('No staff in this department. Add one above.')}</p>)}
    </div>}
    {role === 'admin' && c.status === 'Manual Review' && <>{why}<div className="flex gap-2"><button className="btn" onClick={() => act('review', { decision: 'approve', reason })}>Approve</button><button className="btn" onClick={() => act('review', { decision: 'reject', reason })}>Reject</button></div></>}
    {role === 'serviceman' && c.status === 'Assigned' && <button className="btn" disabled={busy} onClick={() => act('start', {})}>{t('Start work')}</button>}
    {role === 'serviceman' && c.status === 'In Progress' && !busy && <LiveCamera getToken={() => api(`/complaints/${c.id}/capture-token`, {})} onShot={upload} onError={setMsg} />}
    {role === 'user' && c.status === 'Verified' && c.citizen_confirmed !== true && <><p>{t('Is it really fixed?')}</p>{why}<div className="flex gap-2"><button className="btn" onClick={() => act('confirm', { fixed: true })}>{t('Yes, fixed')}</button><button className="btn" onClick={() => act('confirm', { fixed: false, reason })}>{t('No, not fixed')}</button></div></>}
    {busy && <p>Working…</p>}<p className="text-red-600">{msg}</p>
    {role === 'admin' && <button className="block text-red-600 underline" disabled={busy} onClick={() => confirm(`${t('Delete this report?')} ${c.code}`) && act('delete', {})}>{t('Delete report')}</button>}
    <button className="underline" onClick={() => api(`/complaints/${c.id}/timeline`).then(setTl).catch(x => setMsg(x.message))}>Show timeline</button>
    {tl && <ol className="text-sm">{tl.events.map(e => <li key={e.id}>{e.event}: {e.note} <code>{e.hash.slice(0, 8)}</code></li>)}<li><b>{tl.chain_ok ? 'Chain intact' : 'Chain broken'}</b></li></ol>}
  </article>
}
