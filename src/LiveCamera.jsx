import { useRef, useState } from 'react'
import { t } from './strings'
export default function LiveCamera({ getToken, onShot, onError }) {
  const video = useRef(), token = useRef(), [on, setOn] = useState(false)
  const stop = () => { video.current.srcObject?.getTracks().forEach(x => x.stop()); setOn(false) }
  async function open() {
    try {
      token.current = (await getToken()).token
      video.current.srcObject = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
      setOn(true)
    } catch (x) { onError(x.message) }
  }
  function shoot() {
    const v = video.current, c = document.createElement('canvas')
    if (!v.videoWidth) return
    c.width = v.videoWidth; c.height = v.videoHeight
    c.getContext('2d').drawImage(v, 0, 0)
    c.toBlob(b => { stop(); onShot(b, token.current) }, 'image/jpeg', 0.9)
  }
  return <div>
    <video ref={video} autoPlay playsInline muted className={on ? 'w-full rounded-lg' : 'hidden'} />
    <button className="btn w-full" onClick={on ? shoot : open}>{t(on ? 'Take photo' : 'Open camera')}</button>
  </div>
}
