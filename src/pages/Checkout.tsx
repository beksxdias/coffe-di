import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { CartRow } from '../components/CartDrawer'
import { Check } from '../components/Icons'
import { getProduct } from '../data/products'
import { describe, items, money, unitPrice } from '../lib/pricing'
import { useTitle } from '../lib/useTitle'
import { cartCount, cartTotal, useShop, type CartLine } from '../store/shop'

const steps = ['Заказ', 'Контакты', 'Проверка']

/** +7 (7XX) XXX-XX-XX */
function maskPhone(v: string) {
  let d = v.replace(/\D/g, '')
  // код страны: +7…, 8… или 11 цифр с семёркой; десять цифр без плюса — номер целиком
  if (d === '7' || d === '8') return '+7 '
  if (/^[78]/.test(d) && (v.trim().startsWith('+') || d.length !== 10)) d = d.slice(1)
  d = d.slice(0, 10)
  if (!d) return ''
  return '+7 (' + d.slice(0, 3) + (d.length > 3 ? ') ' + d.slice(3, 6) : '') + (d.length > 6 ? '-' + d.slice(6, 8) : '') + (d.length > 8 ? '-' + d.slice(8) : '')
}

function Receipt({ lines }: { lines: CartLine[] }) {
  return (
    <div className="receipt">
      <h2>COFFE DI</h2>
      <ul>{lines.map((l) => { const p = getProduct(l.slug)!; return (
        <li key={l.id}><span>{p.name}{l.qty > 1 && ` × ${l.qty}`}<small>{describe(p, l.sel).join(', ')}</small></span><b>{money(unitPrice(p, l.sel) * l.qty)}</b></li>
      ) })}</ul>
      <div className="receipt-total"><span>Итого, {items(cartCount(lines))}</span><strong>{money(cartTotal(lines))}</strong></div>
    </div>
  )
}

export default function Checkout() {
  useTitle('Оформление заказа')
  const lines = useShop((s) => s.lines)
  const clear = useShop((s) => s.clear)
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [err, setErr] = useState<{ name?: string; phone?: string }>({})
  const [done, setDone] = useState<{ lines: CartLine[]; no: string } | null>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const first = useRef(true)
  useEffect(() => { if (first.current) { first.current = false; return } window.scrollTo({ top: 0 }); title.current?.focus({ preventScroll: true }) }, [step, done])

  const submitContacts = (e: FormEvent) => {
    e.preventDefault()
    const next: typeof err = {}
    if (name.trim().length < 2) next.name = 'Введите имя, хотя бы две буквы'
    if (phone.replace(/\D/g, '').length !== 11) next.phone = 'Введите номер полностью: +7 и ещё 10 цифр'
    setErr(next)
    if (next.name) document.getElementById('name')?.focus()
    else if (next.phone) document.getElementById('phone')?.focus()
    else setStep(2)
  }

  if (done) return (
    <div className="checkout is-done">
      <div className="checkout-main">
        <span className="done-mark"><Check /></span>
        <h1 ref={title} tabIndex={-1}>{name.trim()}, {'демо\u2011заказ'} оформлен</h1>
        <p className="lead">Так покупатель увидел бы подтверждение. Это демонстрационный сайт: заказ никуда не отправлен, деньги не списаны, данные не сохранены.</p>
        <div className="btns"><Link to="/catalog" viewTransition className="btn btn-dark">Вернуться в каталог</Link><Link to="/" viewTransition className="btn btn-line-dark">На главную</Link></div>
      </div>
      <aside><Receipt lines={done.lines} /><p className="receipt-no">Номер для примера: {done.no}</p></aside>
    </div>
  )
  if (!lines.length) return (
    <div className="checkout"><div className="empty"><h1>Корзина пуста</h1><p>Добавьте что-нибудь, и мы вернёмся к оформлению.</p><Link to="/catalog" viewTransition className="btn btn-dark">Открыть каталог</Link></div></div>
  )

  return (
    <div className="checkout">
      <div className="checkout-main">
        <ol className="steps">
          {steps.map((s, i) => <li key={s} className={i < step ? 'is-past' : i === step ? 'is-now' : ''}><button type="button" disabled={i >= step} aria-current={i === step ? 'step' : undefined} onClick={() => setStep(i)}><b>{i < step ? <Check /> : i + 1}</b>{s}</button></li>)}
        </ol>
        <div key={step} className="step">
          {step === 0 && (<>
            <h1 ref={title} tabIndex={-1}>Всё верно?</h1>
            <ul className="rows">{lines.map((l, i) => <CartRow key={i + l.slug} line={l} name={`co${i}`} />)}</ul>
            <button type="button" className="btn btn-dark" onClick={() => setStep(1)}>Дальше, к контактам</button>
          </>)}
          {step === 1 && (
            <form onSubmit={submitContacts} noValidate>
              <h1 ref={title} tabIndex={-1}>Как вас зовут?</h1>
              <div className="field"><label htmlFor="name">Имя</label><input id="name" value={name} onChange={(e) => { setName(e.target.value); setErr({ ...err, name: undefined }) }} autoComplete="given-name" maxLength={40} aria-invalid={!!err.name} aria-describedby="name-e" /><p id="name-e" className="field-err">{err.name}</p></div>
              <div className="field"><label htmlFor="phone">Телефон</label><input id="phone" type="tel" inputMode="tel" value={phone} placeholder="+7 (700) 000-00-00" onChange={(e) => { const v = e.target.value; setPhone(v.length < phone.length ? v : maskPhone(v)); setErr({ ...err, phone: undefined }) }} onBlur={() => setPhone(maskPhone(phone))} autoComplete="tel" aria-invalid={!!err.phone} aria-describedby="phone-e" /><p id="phone-e" className="field-err">{err.phone}</p></div>
              <p className="demo-note">Данные остаются в этой вкладке и никуда не отправляются. Можно ввести вымышленные.</p>
              <div className="btns"><button type="submit" className="btn btn-dark">Дальше, к проверке</button><button type="button" className="btn btn-line-dark" onClick={() => setStep(0)}>Назад</button></div>
            </form>
          )}
          {step === 2 && (<>
            <h1 ref={title} tabIndex={-1}>Проверьте и подтвердите</h1>
            <dl className="confirm">
              <div><dt>Имя</dt><dd>{name.trim()}</dd></div><div><dt>Телефон</dt><dd>{phone}</dd></div>
              <div><dt>Заказ</dt><dd>{items(cartCount(lines))} на {money(cartTotal(lines))}</dd></div><div><dt>Оплата</dt><dd>Не подключена, это демонстрация</dd></div>
            </dl>
            <div className="btns"><button type="button" className="btn btn-dark" onClick={() => { setDone({ lines, no: 'DEMO-' + String(Date.now()).slice(-4) }); clear() }}>Подтвердить демо-заказ</button><button type="button" className="btn btn-line-dark" onClick={() => setStep(1)}>Изменить контакты</button></div>
          </>)}
        </div>
      </div>
      <aside><Receipt lines={lines} /></aside>
    </div>
  )
}
