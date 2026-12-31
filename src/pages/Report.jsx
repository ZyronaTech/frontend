import { useEffect, useState } from 'react'
import { api, gps, shrink } from '../api/client'
import { t, lang } from '../strings'
import PinPicker from '../PinPicker'
import MicButton from '../MicButton'
const departmentFor = { 'Garbage dump': 'Sanitation', Pothole: 'Roads', Streetlight: 'Electrical', 'Water leak': 'Water Supply', Drainage: 'Drainage', Other: 'General' }
const categories = Object.keys(departmentFor)
export default function Report({ done }) {
  const [d, setD] = useState(null), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false)
  const [step, setStep] = useState(null), [pct, setPct] = useState(0), [secs, setSecs] = useState(0)
  useEffect(() => {
    if (!step) return
    const timer = setInterval(() => { setPct(p => p + (step.to - p) * 0.06); setSecs(s => s + 0.25) }, 250)
    return () => clearInterval(timer)
  }, [step])
  const stage = (label, from, to) => { setPct(from); setStep({ label, to }) }
  const [sure, setSure] = useState(false)
  const set = k => e => setD(v => ({ ...v, [k]: e.target.value }))
  async function run(fn) {
    setBusy(true)
    try { await fn() } catch (x) { setMsg(x.message) }
    setBusy(false)
  }
  const pick = e => {
    const photo = e.target.files[0]; e.target.value = ''
    if (!photo) return
    setD(null); setMsg(''); setSecs(0)
    run(async () => {
     try {
      setSure(false)
      stage('Finding your location…', 5, 30)
      const c = await gps(), at = { lat: c.latitude, lng: c.longitude }, fd = new FormData()
      stage('Preparing photo…', 30, 45)
      const small = await shrink(photo)
      Object.entries({ photo: small, lang, ...at }).forEach(e => fd.append(...e))
      stage('Reading your photo…', 45, 95)
      const r = await api('/analyze', fd)
      setD({ photo: small, ...at, category: r.category, accuracy: c.accuracy, suggested: r.ai_ok ? { category: r.category, department: r.department } : null, severity: r.severity, description: r.description, area: r.area, dup: r.duplicate })
      setMsg(r.ai_ok ? t('Check the details and report') : `${t('Fill the details yourself')}. ${r.ai_error || ''}`)
     } finally { setStep(null) }
    })
  }
  const submit = () => run(async () => {
    const { dup, accuracy, suggested, ...fields } = d, fd = new FormData()
    if (suggested?.category === d.category) fields.department = suggested.department
    Object.entries(fields).forEach(e => fd.append(...e))
    const { complaint: c } = await api('/complaints', fd)
    setD(null)
    setMsg(`✓ ${c.code} → ${c.department}. ` + (c.assignee ? `${t('Assigned to')} ${c.assignee.name}, ${c.assignee.mobile}` : t('Waiting for staff in this department')))
    done()
  })
  const movePin = async (lat, lng) => {
    setSure(false)
    setD(v => ({ ...v, lat, lng, accuracy: 0, dup: null }))
    const w = await api('/where?' + new URLSearchParams({ lat, lng, lang })).catch(() => null)
    if (w) setD(v => v && v.lat === lat && v.lng === lng ? { ...v, area: w.area } : v)
  }
  const select = (k, list) => <select className="in" value={d[k]} onChange={set(k)}>{list.map(x => <option key={x} value={x}>{t(x)}</option>)}</select>
  return <section className="card space-y-2">
    <h2 className="font-bold">{t('Report a problem')}</h2>
    <label className="btn block text-center">{t('Take a photo, we fill the rest')}<input hidden type="file" accept="image/jpeg,image/png" capture="environment" disabled={busy} onChange={pick} /></label>
    {step && <div role="status">
      <div className="flex justify-between text-sm"><span>{t(step.label)}</span><span>{Math.round(pct)}% · {Math.floor(secs)}s</span></div>
      <div className="h-3 rounded bg-gray-200 overflow-hidden"><div className="h-full bg-green-600 transition-all" style={{ width: pct + '%' }} /></div>
    </div>}
    <p>{msg}</p>
    {d && <>
      {select('category', categories)}
      <p>{t('Department')}: <b>{d.suggested?.category === d.category ? `${d.suggested.department} (AI)` : departmentFor[d.category]}</b></p>
      {select('severity', ['High', 'Medium', 'Low'])}
      <textarea className="in" rows="5" maxLength="1000" value={d.description} onChange={set('description')} placeholder={t('Describe the problem: what, since when, nearby landmark')} />
      <MicButton onText={text => setD(v => v && { ...v, description: (v.description + ' ' + text).trim().slice(0, 1000) })} />
      <input className="in" value={d.area} onChange={set('area')} placeholder={t('Area')} />
      <PinPicker lat={d.lat} lng={d.lng} accuracy={d.accuracy} onMove={movePin} />
      {d.dup && <button className="btn w-full" disabled={busy} onClick={() => run(async () => { await api(`/complaints/${d.dup.id}/upvote`, {}); setD(null); setMsg('✓ ' + d.dup.code) })}>{t('Already reported. Support it')} ({d.dup.code})</button>}
      <label className="flex gap-2"><input type="checkbox" checked={sure} onChange={e => setSure(e.target.checked)} />{t('I checked the pin. The location is correct.')}</label>
      <button className="btn w-full" disabled={busy || !sure} onClick={submit}>{t('Report')}</button>
    </>}
  </section>
}
