import { useState } from 'react'

interface Props { name: string; alt: string; sizes?: string; eager?: boolean; className?: string; parallax?: number; ratio?: 'product' | 'scene' }

/** Снимок товара называется по его slug; здесь исключения */
const fileFor: Record<string, string> = { espresso: 'shot-espresso' }

/** Фото с двумя размерами, мягким проявлением и запасным видом, если файл не загрузился. */
export function Photo({ name, alt, sizes = '33vw', eager, className = '', parallax, ratio = 'product' }: Props) {
  const [state, setState] = useState<'wait' | 'ok' | 'fail'>('wait')
  const file = fileFor[name] ?? name
  const [w1, w2] = ratio === 'product' ? [480, 1120] : [900, 2000]
  return (
    <span className={`photo ${className} is-${state}`}>
      {state === 'fail' ? (
        <span className="photo-fail" role="img" aria-label={alt}>Фото не загрузилось</span>
      ) : (
        <img
          key={name} data-parallax={parallax}
          src={`${import.meta.env.BASE_URL}photos/${file}.webp`} srcSet={`${import.meta.env.BASE_URL}photos/${file}-s.webp ${w1}w, ${import.meta.env.BASE_URL}photos/${file}.webp ${w2}w`} sizes={sizes}
          alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" fetchPriority={eager ? 'high' : undefined} draggable={false}
          ref={(el) => { if (el?.complete && el.naturalWidth) setState('ok') }}
          onLoad={() => setState('ok')} onError={() => setState('fail')}
        />
      )}
    </span>
  )
}
