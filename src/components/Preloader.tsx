import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { calm } from '../lib/motion'
import { useJourney } from '../store/journey'
import { useUi } from '../store/shop'

const KEY = 'coffe-di-intro'
const seen = () => { try { return !!sessionStorage.getItem(KEY) } catch { return false } }

/**
 * Зерно вкатывается в слово и становится буквой O.
 * Анимируются только transform и opacity: они идут на композиторе и не дёргаются, пока собирается 3D.
 */
export function Preloader() {
  const [phase, setPhase] = useState<'play' | 'leave' | 'gone'>(() => (seen() ? 'gone' : 'play'))
  const setReady = useUi((s) => s.setReady)
  const { pathname } = useLocation()
  const [home] = useState(pathname === '/')
  const scene = useJourney((s) => s.sceneReady)
  const [minDone, setMin] = useState(false)

  useEffect(() => {
    if (phase === 'gone') { setReady(); return }
    const min = setTimeout(() => setMin(true), calm() ? 500 : 2100)
    const max = setTimeout(() => setPhase('leave'), 6000)
    return () => { clearTimeout(min); clearTimeout(max) }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (phase === 'play' && minDone && (scene || !home)) setPhase('leave') }, [phase, minDone, scene, home])
  useEffect(() => {
    if (phase !== 'leave') return
    try { sessionStorage.setItem(KEY, '1') } catch { /* приватный режим */ }
    setReady()
    const t = setTimeout(() => setPhase('gone'), 1000)
    return () => clearTimeout(t)
  }, [phase, setReady])

  if (phase === 'gone') return null
  return (
    <div className={`intro is-${phase}`} role="status" aria-label="COFFE DI загружается">
      <div className="intro-word" aria-hidden="true">
        {[...'COFFE DI'].map((ch, i) => i === 1 ? (
          <span key={i} className="intro-o">
            <i>O</i>
            <svg viewBox="0 0 100 100">
              <defs><radialGradient id="bean" cx=".34" cy=".26" r=".9"><stop offset="0" stopColor="#a8693c" /><stop offset=".45" stopColor="#6d3c1f" /><stop offset="1" stopColor="#2a1108" /></radialGradient></defs>
              <ellipse cx="50" cy="50" rx="35" ry="46" fill="url(#bean)" />
              <path d="M52 5C36 24 66 38 51 54S40 78 50 95" fill="none" stroke="#1d0b04" strokeWidth="6.500" strokeLinecap="round" />
              <path d="M56 7C41 25 70 39 55 55S45 78 53 92" fill="none" stroke="#b97a49" strokeOpacity=".5" strokeWidth="1.600" strokeLinecap="round" />
            </svg>
          </span>
        ) : <span key={i} className="intro-l" style={{ '--i': i } as React.CSSProperties}><i>{ch === ' ' ? '\u00a0' : ch}</i></span>)}
      </div>
    </div>
  )
}
