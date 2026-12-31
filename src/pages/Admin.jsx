import { useState } from 'react'
import { api } from '../api/client'
import { t } from '../strings'

export default function Admin({ departments, staff, reload }) {
  const [err, setErr] = useState('')
  async function send(path, body) {
    setErr('')
    try { await api(path, body); await reload(); return true } catch (x) { setErr(x.message); return false }
  }
  async function add(e, path, convert = d => d) {
    e.preventDefault()
    const form = e.target
    if (await send(path, convert(Object.fromEntries(new FormData(form))))) form.reset()
  }
  return <details className="card space-y-3">
    <summary className="font-bold cursor-pointer">{t('Departments and staff')}</summary>
    <p className="text-red-600">{err}</p>
    {departments.map(d => <div key={d.id} className="border-t pt-2">
      <div className="flex justify-between gap-2"><b className={d.active ? '' : 'line-through opacity-50'}>{d.name}</b>
        <button className="underline" onClick={() => send(`/departments/${d.id}/active`, { active: !d.active })}>{t(d.active ? 'Remove' : 'Restore')}</button></div>
      {staff.filter(s => s.department_id === d.id).map(s => <div key={s.id} className="flex justify-between gap-2 text-sm pl-3">
        <span>{s.name} · {s.mobile}</span>
        <button className="underline" onClick={() => confirm(`${t('Remove')} ${s.name}?`) && send(`/servicemen/${s.id}/remove`, {})}>{t('Remove')}</button>
      </div>)}
    </div>)}
    <form className="flex gap-2 border-t pt-3" onSubmit={e => add(e, '/departments')}>
      <input className="in" name="name" placeholder={t('New department')} minLength="2" maxLength="40" required /><button className="btn">{t('Add')}</button>
    </form>
    <form className="space-y-2 border-t pt-3" onSubmit={e => add(e, '/servicemen', d => ({ ...d, department_id: +d.department_id }))}>
      <b>{t('Add staff')}</b>
      <select className="in" name="department_id" required defaultValue=""><option value="" disabled>{t('Department')}</option>{departments.filter(d => d.active).map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select>
      <input className="in" name="name" placeholder={t('Full name')} required />
      <input className="in" name="mobile" inputMode="numeric" pattern="[6-9][0-9]{9}" maxLength="10" placeholder={t('Mobile')} required />
      <input className="in" name="email" type="email" placeholder={t('Email')} required />
      <input className="in" name="password" type="password" minLength="8" autoComplete="new-password" placeholder={t('Password')} required />
      <button className="btn w-full">{t('Add staff')}</button>
    </form>
  </details>
}
