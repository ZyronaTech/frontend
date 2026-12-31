import { useState } from 'react'
import { api } from '../api/client'
import { t } from '../strings'

export default function Auth({ onLogin }) {
  const [mobile, setMobile] = useState(''), [step, setStep] = useState('mobile'), [err, setErr] = useState(''), [busy, setBusy] = useState(false)
  async function submit(e) {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.target))
    setBusy(true); setErr('')
    try {
      if (step === 'mobile') setStep((await api('/auth/check', { mobile })).exists ? 'login' : 'register')
      else onLogin(await api('/auth/' + step, { ...data, mobile }))
    } catch (x) { setErr(x.message) }
    setBusy(false)
  }
  return <form onSubmit={submit} className="card space-y-3">
    <p>{t('Resolved only when there is proof.')}</p>
    <input className="in" inputMode="numeric" maxLength="10" pattern="[6-9][0-9]{9}" placeholder={t('Mobile')} value={mobile} required
      onChange={e => { setMobile(e.target.value.replace(/\D/g, '')); setStep('mobile'); setErr('') }} />
    {step === 'register' && <>
      <p className="font-bold">{t('New here? Create your account')}</p>
      <input className="in" name="name" placeholder={t('Full name')} minLength="2" required />
      <input className="in" name="email" type="email" placeholder={t('Email')} required />
    </>}
    {step !== 'mobile' && <input key={step} className="in" name="password" type="password" minLength={step === 'register' ? 8 : undefined} placeholder={t('Password')} required autoFocus={step === 'login'} />}
    <button className="btn w-full" disabled={busy}>{t(step === 'mobile' ? 'Continue' : step === 'login' ? 'Log in' : 'Create account')}</button>
    <p className="text-red-600">{err}</p>
  </form>
}
