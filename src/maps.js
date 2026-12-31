import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { t } from './strings'

// Adds satellite and street views with a switch in the corner.
export function addLayers(map) {
  const satellite = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    { maxZoom: 20, maxNativeZoom: 18, attribution: 'Imagery &copy; Esri, Maxar, Earthstar Geographics' })
  const names = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
    { maxZoom: 20, maxNativeZoom: 18 })
  const street = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 20, maxNativeZoom: 19, attribution: '&copy; OpenStreetMap' })
  const hybrid = L.layerGroup([satellite, names]).addTo(map)
  L.control.layers({ [t('Satellite')]: hybrid, [t('Street map')]: street }, {}, { collapsed: false }).addTo(map)
}
