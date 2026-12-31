import { useEffect, useRef, useState } from 'react'

// Live capture, with a file upload fallback when the camera is unavailable
export default function LiveCamera({ onPhoto }) {
  const video = useRef(null)
  const [stream, setStream] = useState(), [error, setError] = useState('')
  useEffect(() => { if (stream) video.current.srcObject = stream; return () => stream?.getTracks().forEach(t => t.stop()) }, [stream])
  const open = () => navigator.mediaDevices?.getUserMedia({ video: { facingMode: 'environment' } }).then(setStream).catch(() => setError('Camera unavailable. Upload a photo instead.'))
  const snap = () => {
    const v = video.current, c = Object.assign(document.createElement('canvas'), { width: v.videoWidth, height: v.videoHeight })
    c.getContext('2d').drawImage(v, 0, 0)
    c.toBlob(b => { onPhoto(new File([b], 'after.jpg', { type: 'image/jpeg' }), true); setStream() }, 'image/jpeg', 0.9)
  }
  return <div className="space-y-2">
    {stream ? <><video ref={video} autoPlay playsInline muted className="w-full rounded-xl" /><button className="btn w-full" onClick={snap}>Capture</button></>
      : <button className="btn w-full" onClick={open}>Open camera</button>}
    {error && <p className="text-sm text-red-700">{error}</p>}
    <label className="block text-sm">Or upload a file (goes to manual review)
      <input type="file" accept="image/jpeg,image/png" className="field mt-1" onChange={e => e.target.files[0] && onPhoto(e.target.files[0], false)} /></label>
  </div>
}
