import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { NavLink } from 'react-router-dom'
import { logout as loggedOut } from '../store/authSlice'
import { SITE } from '../config'

const links = {
  citizen: [['/dashboard', 'Home'], ['/report', 'Report a problem'], ['/track', 'Track complaint'], ['/notifications', 'Notifications']],
  serviceman: [['/tasks', 'My tasks']],
  admin: [['/admin', 'Complaint register']],
}

export default function Navbar() {
  const unread = useSelector(s => s.complaints.notifications.filter(n => !n.isRead).length)
  const dispatch = useDispatch()
  const user = useSelector(s => s.auth.user)
  const [contrast, setContrast] = useState(() => 'contrast' in document.documentElement.dataset)
  const size = px => { document.documentElement.style.fontSize = `${px}px` }
  const toggle = () => { document.documentElement.toggleAttribute('data-contrast', !contrast); setContrast(!contrast) }
  const tool = 'min-h-9 min-w-9 cursor-pointer rounded-lg px-2 hover:bg-white/15'
  return <header>
    <a href="#main" className="sr-only focus:not-sr-only focus:block focus:bg-white focus:p-2">Skip to main content</a>
    <div className="bg-navy text-sm text-white"><div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between px-4">
      <span>{SITE.government}</span>
      <div role="group" aria-label="Display settings">
        <button className={tool} aria-label="Decrease text size" onClick={() => size(14)}>A-</button>
        <button className={tool} aria-label="Normal text size" onClick={() => size(16)}>A</button>
        <button className={tool} aria-label="Increase text size" onClick={() => size(19)}>A+</button>
        <button className={tool} aria-pressed={contrast} onClick={toggle}>High contrast</button>
      </div></div></div>
    <div className="tricolour" aria-hidden="true" />
    <div className="border-b border-gov/15 bg-white"><div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-4">
      <img src="/logo.svg" alt="Municipal Corporation logo" className="size-20 shrink-0" />
      <div className="border-l border-gov/25 pl-4"><p className="text-xl leading-snug font-bold text-gov sm:text-2xl">{SITE.department}</p>
        <p className="font-semibold">{SITE.government}</p><p className="text-sm text-navy/70">{SITE.app}</p></div>
    </div></div>
    <nav aria-label="Main" className="bg-brand text-white"><div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between px-4">
      <div className="flex overflow-x-auto">{(links[user?.role] || []).map(([to, label]) =>
        <NavLink key={to} to={to} className="shrink-0 border-b-4 border-transparent px-4 py-3 font-semibold aria-[current=page]:border-cyan aria-[current=page]:bg-gov">{label}{to === '/notifications' && unread > 0 && ` (${unread})`}</NavLink>)}</div>
      {user && <div className="flex items-center gap-4 text-sm"><span>Signed in: {user.name}</span>
        <button className="my-1 min-h-10 cursor-pointer rounded-xl border border-white px-3" onClick={() => dispatch(loggedOut())}>Log out</button></div>}
    </div></nav>
  </header>
}
