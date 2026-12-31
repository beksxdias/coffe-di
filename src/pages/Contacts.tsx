import { Photo } from '../components/Photo'
import { contacts } from '../data/contacts'
import { useScene } from '../lib/motion'
import { useTitle } from '../lib/useTitle'
import { useUi } from '../store/shop'

export default function Contacts() {
  useTitle('Контакты')
  const say = useUi((s) => s.say)
  const ref = useScene()
  const copy = async (label: string, v: string) => {
    try { await navigator.clipboard.writeText(v); say(`${label}: скопировано`) } catch { say(`Не удалось скопировать. ${label}: ${v}`) }
  }
  return (
    <div className="contacts" ref={ref}>
      <div className="contacts-main">
        <h1>Приходите на кофе</h1>
        <p className="demo-note">Все контакты на этой странице — примеры. Перед запуском сайта сюда подставят настоящие.</p>
        <dl>
          {Object.values(contacts).map((c) => (
            <div key={c.label}><dt>{c.label}</dt><dd>{c.value}</dd><dd><button type="button" className="link" onClick={() => copy(c.label, c.value)} aria-label={`Скопировать: ${c.label}`}>Скопировать</button></dd></div>
          ))}
          <div><dt>Часы работы</dt><dd>Каждый день, 8:00–22:00</dd></div>
        </dl>
      </div>
      <div className="contacts-photo"><Photo name="place-window" alt="Столик у окна в утреннем свете" ratio="scene" eager sizes="50vw" parallax={5} /></div>
    </div>
  )
}
