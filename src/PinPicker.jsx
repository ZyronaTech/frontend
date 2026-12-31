import { useEffect, useRef } from 'react'
import L from 'leaflet'
import { addLayers } from './maps'
import { t } from './strings'

// Lets the citizen move the pin when the device location is wrong.
export default function PinPicker({ lat, lng, accuracy, onMove }) {
  const box = useRef(), map = useRef(), pin = useRef(), move = useRef(onMove)
  move.current = onMove
  useEffect(() => {
    map.current = L.map(box.current).setView([lat, lng], accuracy > 500 ? 15 : 18)
    addLayers(map.current)
    pin.current = L.circleMarker([lat, lng], { radius: 10, color: '#fff', weight: 3, fillColor: '#2563eb', fillOpacity: 1 }).addTo(map.current)
    map.current.on('click', e => { const p = e.latlng.wrap(); pin.current.setLatLng(p); move.current(p.lat, p.lng) })
    return () => map.current.remove()
  }, [])
  return <div>
    <p className="text-sm">{t('Tap the map to set the exact spot')}{accuracy > 50 && <b className="text-red-600"> (±{Math.round(accuracy)} m)</b>}</p>
    <div ref={box} className="h-72 rounded-lg z-0" />
  </div>
}
