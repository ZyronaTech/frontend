import { useEffect, useRef, useState } from 'react'
import { t, lang } from './strings'
const Speech = window.SpeechRecognition || window.webkitSpeechRecognition

export default function MicButton({ onText }) {
  const rec = useRef(), [on, setOn] = useState(false), [err, setErr] = useState('')
  useEffect(() => () => rec.current?.abort(), [])
  if (!Speech) return <p className="text-sm">{t('Voice typing works in Chrome. You can type instead.')}</p>
  function toggle() {
    if (on) return rec.current.stop()
    const r = new Speech()
    r.lang = { hi: 'hi-IN', mr: 'mr-IN' }[lang] || 'en-IN'
    r.continuous = true
    r.onresult = e => { for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) onText(e.results[i][0].transcript.trim()) }
    r.onerror = e => setErr(t('Mic did not work') + ': ' + e.error)
    r.onend = () => setOn(false)
    rec.current = r; setErr(''); setOn(true); r.start()
  }
  return <div>
    <button type="button" className="btn w-full" onClick={toggle}>{on ? '⏹ ' + t('Stop') : '🎤 ' + t('Speak the details')}</button>
    <p className="text-red-600 text-sm">{err}</p>
  </div>
}
