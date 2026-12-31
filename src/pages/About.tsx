import { Link } from 'react-router-dom'
import { Photo } from '../components/Photo'
import { gsap, useScene } from '../lib/motion'
import { useTitle } from '../lib/useTitle'

const craft = [
  ['Вечер', 'Замешиваем тесто для круассанов и варим сиропы. Всё это должно отдохнуть до утра.'],
  ['Ночь', 'Медовик пропитывается, чизкейки остывают в печи, муссы схватываются в холоде.'],
  ['Шесть утра', 'Печём, глазируем, раскладываем ягоды. Первый эспрессо пробует бариста и правит помол.'],
  ['Восемь утра', 'Открываем двери. Витрина полная, и к закрытию она должна опустеть.'],
]

export default function About() {
  useTitle('О нас')
  const ref = useScene((root) => {
    gsap.to('.about-hero .photo', { scale: 1.18, ease: 'none', scrollTrigger: { trigger: '.about-hero', start: 'top top', end: 'bottom top', scrub: true } })
    gsap.to('.about-hero h1', { yPercent: 60, ease: 'none', scrollTrigger: { trigger: '.about-hero', start: 'top top', end: 'bottom top', scrub: true } })
    // слова философии загораются по мере чтения
    gsap.fromTo(root.querySelectorAll('.creed span'), { opacity: 0.16 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '.creed', start: 'top 78%', end: 'bottom 45%', scrub: 0.4 } })
  })
  const creed = 'Мы не гонимся за сложными рецептами. Берём хороший продукт, даём ему время и останавливаемся раньше, чем он станет слишком сладким.'
  return (
    <div className="about" ref={ref}>
      <section className="about-hero">
        <Photo name="hands-sugar" alt="Кондитер посыпает торт сахарной пудрой" ratio="scene" eager sizes="100vw" />
        <h1>Кофейня, которая начиналась с одного торта</h1>
      </section>

      <section className="about-story">
        <div data-lines><h2><span className="line"><span>История</span></span></h2></div>
        <div className="prose">
          <p>По нашей легенде, всё началось на домашней кухне с фисташкового мусса, который никак не хотел держать форму. На двадцатой попытке он наконец застыл, и торт пришлось отдать соседям. Назавтра они вернулись с пустой тарелкой и вопросом, можно ли купить ещё.</p>
          <p>Так появилась идея COFFE DI: небольшое место, где кондитер и бариста работают за одной стойкой и придумывают меню вместе.</p>
          <p className="fiction">COFFE DI — вымышленная кофейня, а этот текст написан для демонстрации сайта.</p>
        </div>
        <div className="about-pair">
          <Photo name="place-lamp" alt="Лампа над деревянным столом" ratio="scene" sizes="40vw" parallax={6} />
          <Photo name="hands-barista" alt="Бариста вливает молоко в чашку" ratio="scene" sizes="30vw" parallax={9} />
        </div>
      </section>

      <section className="creed" aria-label="Философия"><p>{creed.split(' ').map((w, i) => <span key={i}>{w} </span>)}</p></section>

      <section className="about-quality">
        <div className="q-photo" data-open><Photo name="pistachio" alt="Очищенная фисташка крупным планом" ratio="scene" sizes="55vw" parallax={7} /></div>
        <div className="prose">
          <h2>Продукты, которые не нужно прятать</h2>
          <p>Масло 82%, сливки без растительных жиров, шоколад от 60% какао. Фисташковая паста состоит из фисташки, поэтому наш мусс оливковый, а не ярко-зелёный.</p>
          <p>Ягоду берём по сезону. Если клубника сегодня не пахнет клубникой, торта с ней сегодня не будет.</p>
        </div>
      </section>

      <section className="about-craft">
        <h2>Сутки до витрины</h2>
        <ol>{craft.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol>
      </section>

      <section className="about-place">
        <Photo name="place-counter" alt="Светлая стойка кофейни" ratio="scene" sizes="100vw" parallax={8} />
        <div className="place-card">
          <h2>Заходите надолго</h2>
          <p>Музыка тише разговора, свет теплее, чем на улице, а розетки есть у каждого стола у окна. Можно взять один эспрессо и просидеть с книгой до вечера.</p>
          <Link to="/contacts" viewTransition className="btn btn-dark">Как нас найти</Link>
        </div>
      </section>
    </div>
  )
}
