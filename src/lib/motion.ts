import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react'

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })
export { gsap, ScrollTrigger }

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export let lenis: Lenis | null = null
export function useSmoothScroll() {
  useEffect(() => {
    if (calm()) return
    const l = new Lenis({ lerp: 0.11, wheelMultiplier: 0.95 })
    lenis = l
    l.on('scroll', ScrollTrigger.update)
    const tick = (t: number) => l.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => { gsap.ticker.remove(tick); l.destroy(); lenis = null }
  }, [])
}
export function scrollToY(y: number) {
  if (lenis) lenis.scrollTo(y, { duration: 1.4 })
  else window.scrollTo({ top: y })
}

/** Эффекты страницы, описанные data-атрибутами: парное раскрытие фото и параллакс. */
export function useScene(setup?: (root: HTMLElement) => void, deps: unknown[] = []): RefObject<HTMLDivElement | null> {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const root = ref.current
    if (!root || calm()) return
    const ctx = gsap.context(() => {
      root.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
        const k = Number(el.dataset.parallax)
        gsap.fromTo(el, { yPercent: -k }, { yPercent: k, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } })
      })
      root.querySelectorAll<HTMLElement>('[data-lines]').forEach((el) => {
        gsap.from(el.querySelectorAll('.line > span'), { yPercent: 108, duration: 1.1, stagger: 0.09, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 86%' } })
      })
      root.querySelectorAll<HTMLElement>('[data-open]').forEach((el) => {
        gsap.fromTo(el, { clipPath: 'inset(18% 12% 18% 12%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 35%', scrub: 0.6 } })
      })
      setup?.(root)
    }, root)
    const t = setTimeout(() => ScrollTrigger.refresh(), 350)
    return () => { clearTimeout(t); ctx.revert() }
  }, deps) // eslint-disable-line react-hooks/exhaustive-deps
  return ref
}
