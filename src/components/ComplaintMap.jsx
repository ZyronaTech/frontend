import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { SITE } from '../config'

const colors = { Pending: '#dc2626', Assigned: '#1556a6', 'In Progress': '#f28c18', 'Manual Review': '#9333ea', Verified: '#16a34a' }
// Pin with a yellow ring under it, filled with the status colour
const pin = color => `<svg viewBox="0 0 40 48" width="100%" height="100%"><ellipse cx="20" cy="41" rx="15" ry="5" fill="none" stroke="#f5bd3d" stroke-width="3.5"/><path d="M20 41C14 31 7 24 7 16a13 13 0 1 1 26 0c0 8-7 15-13 25z" fill="${color}" stroke="#fff" stroke-width="1.5"/><circle cx="20" cy="16" r="5" fill="#fff"/></svg>`
const inArea = c => c.lat !== '' && c.lng !== '' && L.latLngBounds(SITE.map.bounds).contains([c.lat, c.lng])

export default function ComplaintMap({ items }) {
  const box = useRef(), map = useRef(), pins = useRef()
  const navigate = useNavigate()
  useEffect(() => {
    map.current = L.map(box.current, { center: SITE.map.center, zoom: 13, minZoom: 12, maxBounds: SITE.map.bounds, maxBoundsViscosity: 1, scrollWheelZoom: false })
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap contributors' }).addTo(map.current)
    pins.current = L.layerGroup().addTo(map.current)
    return () => map.current.remove()
  }, [])
  useEffect(() => {
    pins.current.clearLayers()
    items.filter(inArea).forEach(c => {
      const link = document.createElement('button')
      link.className = 'cursor-pointer text-left font-semibold underline'
      link.textContent = `${c.code}: ${c.category}, ${c.status}`
      link.onclick = () => navigate(`/admin/complaints/${c.id}`)
      L.marker([c.lat, c.lng], { title: `${c.code}: ${c.status}`, icon: L.divIcon({ html: pin(colors[c.status]), className: '', iconSize: [40, 48], iconAnchor: [20, 41], popupAnchor: [0, -36] }) }).bindPopup(link).addTo(pins.current)
    })
  }, [items])
  const hidden = items.length - items.filter(inArea).length
  return <section className="card space-y-2">
    <h2 className="text-lg font-bold text-gov">Problem locations in {SITE.map.name}</h2>
    <div ref={box} className="isolate h-96 w-full rounded-lg" />
    <div className="flex flex-wrap gap-3 text-sm">{Object.entries(colors).map(([n, c]) => <span key={n} className="flex items-center gap-1"><span className="h-6 w-5" dangerouslySetInnerHTML={{ __html: pin(c) }} />{n}</span>)}</div>
    {hidden > 0 && <p className="text-sm">Not on the map: {hidden} (no GPS location, or outside {SITE.map.name}).</p>}
  </section>
}
