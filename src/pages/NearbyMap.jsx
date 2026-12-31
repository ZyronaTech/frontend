import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import { addLayers } from '../maps'
import { api, gps } from '../api/client'
import { t, lang } from '../strings'
const pin = { Verified: '#16a34a', Pending: '#dc2626' } // other states are orange

export default function NearbyMap({ role, version }) {
  const box = useRef(), map = useRef(), layer = useRef()
  const [area, setArea] = useState(''), [rough, setRough] = useState(0), [data, setData] = useState(null), [err, setErr] = useState(''), [tick, setTick] = useState(0)

  useEffect(() => {
    map.current = L.map(box.current)   // no view until we know the location
    addLayers(map.current)
    layer.current = L.layerGroup().addTo(map.current)
    return () => map.current.remove()
  }, [])

  useEffect(() => {
    let live = true
    async function load() {
      setErr(''); setArea(t('Finding your location…'))
      let at = null
      try { const c = await gps(); at = { lat: c.latitude, lng: c.longitude }; if (live) setRough(c.accuracy) }
      catch (x) { if (live) { setErr(`${x.message}. ${t('Click the lock icon near the address bar, allow Location, then press Refresh.')}`); setArea('') } }
      if (at && live) map.current.setView([at.lat, at.lng], 18)   // jump to the user straight away
      try {
        if (!at && role !== 'admin') return
        const d = await api('/nearby?' + new URLSearchParams(at || {}))
        if (!live) return
        setData(d); layer.current.clearLayers()
        d.items.forEach(c => L.circleMarker([c.lat, c.lng], { radius: 8, color: '#fff', weight: 2, fillColor: pin[c.status] || '#f59e0b', fillOpacity: 1 })
          .bindPopup(`<b>${c.code}</b><br>${t(c.category)}<br>${t(c.status)} · 👍 ${c.upvotes}`).addTo(layer.current))
        if (at) L.circleMarker([at.lat, at.lng], { radius: 9, color: '#fff', weight: 3, fillColor: '#2563eb', fillOpacity: 1 }).bindPopup(t('You are here')).addTo(layer.current)
        if (!at && d.items.length) map.current.fitBounds(d.items.map(c => [c.lat, c.lng]), { padding: [30, 30], maxZoom: 17 })
        if (at) {
          const w = await api('/where?' + new URLSearchParams({ ...at, lang })).catch(() => null)
          if (live) setArea(w?.area || `${at.lat.toFixed(4)}, ${at.lng.toFixed(4)}`)
        }
      } catch (x) { if (live) { setErr(x.message); setArea('') } }
    }
    load()
    return () => { live = false }
  }, [role, version, tick])

  const near = data?.items.filter(c => c.near) || []
  return <section className="card space-y-2">
    <div className="flex justify-between gap-2"><p className="font-bold">📍 {area || t('Location not available')}</p><button className="underline" onClick={() => setTick(n => n + 1)}>{t('Refresh')}</button></div>
    {rough > 200 && <p className="text-sm text-red-600">{t('Location is approximate')} (±{rough > 1000 ? (rough / 1000).toFixed(1) + ' km' : Math.round(rough) + ' m'}). {t('Use a phone for exact location.')}</p>}
    {data && <p className="text-sm"><b>{data.people}</b> {t('people reported or supported')} · <b>{near.length}</b> {t('complaints within 1 km')}</p>}
    <div ref={box} className="h-72 rounded-lg z-0" />
    <p className="text-xs">🔵 {t('You are here')} · 🔴 {t('Pending')} · 🟠 {t('In Progress')} · 🟢 {t('Verified')}</p>
    <p className="text-red-600 text-sm">{err}</p>
  </section>
}
