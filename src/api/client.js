export const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')
export const asset = url => (url?.startsWith('/') ? BASE + url : url)

export async function api(path, body) {
  const form = body instanceof FormData
  const token = sessionStorage.getItem('token')
  const r = await fetch(BASE + '/api' + path, {
    method: body ? 'POST' : 'GET',
    headers: { ...(token && { Authorization: 'Bearer ' + token }), ...(body && !form && { 'Content-Type': 'application/json' }) },
    body: form ? body : body && JSON.stringify(body),
  }).catch(() => { throw new Error('Server not reachable') })
  const data = await r.json().catch(() => ({ error: 'Server not reachable' }))
  if (r.status === 401 && token) { sessionStorage.clear(); location.reload() }
  if (!r.ok) throw new Error(data.error)
  return data
}

// Waits a few seconds for the most accurate fix, instead of taking the first rough one.
export const gps = () => new Promise((ok, no) => {
  if (!navigator.geolocation) return no(new Error('Location not supported'))
  let best = null, done = false, id = null
  const finish = () => {
    if (done) return
    done = true
    clearTimeout(timer)
    if (id !== null) navigator.geolocation.clearWatch(id)
    best ? ok(best) : no(new Error('Allow location access'))
  }
  const timer = setTimeout(finish, 8000)
  id = navigator.geolocation.watchPosition(p => {
    if (!best || p.coords.accuracy < best.accuracy) best = p.coords
    if (best.accuracy <= 30) finish()
  }, e => { if (e.code === 1 || !best) finish() }, { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 })
  if (done) navigator.geolocation.clearWatch(id)
})

// smaller photo = faster upload and AI reading
export async function shrink(file) {
  try {
    const img = await createImageBitmap(file), k = Math.min(1, 1280 / Math.max(img.width, img.height)), c = document.createElement('canvas')
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k)
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
    const blob = await new Promise(ok => c.toBlob(ok, 'image/jpeg', 0.85))
    return blob ? new File([blob], 'photo.jpg', { type: 'image/jpeg' }) : file
  } catch { return file }
}
