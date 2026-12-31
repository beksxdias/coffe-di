import type { Choice, OptionGroup } from './types'

const c = (id: string, label: string, delta = 0, hint?: string): Choice => ({ id, label, delta, hint })
const single = (id: string, label: string, choices: Choice[], initial?: string): OptionGroup => ({ id, label, type: 'single', choices, initial })
const multi = (id: string, label: string, choices: Choice[]): OptionGroup => ({ id, label, type: 'multi', choices })

/* ---- Кофе ---- */
export const cup = (s: string, m: string, l?: string) =>
  single('size', 'Размер', [c('s', 'S', 0, s), c('m', 'M', 250, m), ...(l ? [c('l', 'L', 500, l)] : [])])
export const shots = single('shots', 'Порция', [c('single', 'Одинарный', 0, '30 мл'), c('double', 'Двойной', 350, '60 мл')])
export const milk = single('milk', 'Молоко', [c('cow', 'Коровье'), c('lactose-free', 'Безлактозное', 250), c('oat', 'Овсяное', 400), c('almond', 'Миндальное', 450), c('coconut', 'Кокосовое', 400)])
export const beans = single('beans', 'Зерно', [c('house', 'Фирменная смесь'), c('ethiopia', 'Эфиопия', 200, 'цветочная'), c('decaf', 'Без кофеина', 200)])
export const coffeeExtras = multi('extras', 'Добавить', [c('shot', 'Порция эспрессо', 300), c('vanilla', 'Ванильный сироп', 200), c('caramel', 'Карамельный сироп', 200), c('hazelnut', 'Ореховый сироп', 200), c('cream', 'Взбитые сливки', 300)])
export const blackExtras = multi('extras', 'Добавить', [c('shot', 'Порция эспрессо', 300), c('milk', 'Молоко отдельно', 150), c('lemon', 'Долька лимона', 100)])
export const rafTaste = single('taste', 'Вкус', [c('vanilla', 'Ваниль'), c('lavender', 'Лаванда', 150), c('halva', 'Халва', 250), c('citrus', 'Цитрус', 150)])

/* ---- Bubble tea ---- */
export const bubbleSize = single('size', 'Размер', [c('s', 'S', 0, '400 мл'), c('m', 'M', 300, '500 мл'), c('l', 'L', 600, '700 мл')])
export const sugar = single('sugar', 'Сладость', [c('0', 'Без сахара'), c('50', 'Половина'), c('100', 'Обычная')], '50')
export const ice = single('ice', 'Лёд', [c('none', 'Без льда'), c('less', 'Меньше'), c('full', 'Обычно')], 'full')
export const teaBase = single('base', 'Чай', [c('black', 'Ассам'), c('green', 'Жасминовый зелёный'), c('oolong', 'Улун', 150)])
export const toppings = multi('toppings', 'Топпинги', [c('tapioca', 'Тапиока', 300), c('jelly', 'Кокосовое желе', 300), c('mango-pop', 'Шарики манго', 350), c('berry-pop', 'Шарики клубники', 350), c('pudding', 'Молочный пудинг', 350), c('cheese', 'Сырная пенка', 450)])

/* ---- Торты ---- */
export const cakeSize = (kilo: number) =>
  single('size', 'Размер', [c('slice', 'Порция', 0, '150 г'), c('1', '1 кг', kilo, '6–8 гостей'), c('2', '2 кг', Math.round((kilo * 1.95) / 100) * 100, '12–16 гостей'), c('3', '3 кг', Math.round((kilo * 2.85) / 100) * 100, '20–24 гостя')])
export const cakeExtras = multi('extras', 'Дополнить', [c('berries', 'Свежие ягоды', 1200), c('candles', 'Свечи', 600), c('plaque', 'Шоколадная табличка', 900), c('box', 'Подарочная коробка', 1100)])
export const cheesecakeSize = (whole: number) => single('size', 'Размер', [c('slice', 'Порция', 0, '140 г'), c('half', 'Половина', Math.round((whole * 0.52) / 100) * 100, '6 порций'), c('whole', 'Целый', whole, '12 порций')])
export const cheesecakeSauce = multi('extras', 'Соус', [c('berry', 'Ягодный', 350), c('caramel', 'Солёная карамель', 350), c('chocolate', 'Тёмный шоколад', 350)])

/* ---- Десерты ---- */
export const pack = (n1: string, n2: string, d2: number, n3: string, d3: number) =>
  single('size', 'Набор', [c('a', n1), c('b', n2, d2), c('c', n3, d3)])
export const taste = (...list: [string, string, number?][]) => single('taste', 'Вкус', list.map(([id, l, d]) => c(id, l, d ?? 0)))
export const warm = single('serve', 'Подача', [c('warm', 'Подогреть'), c('cold', 'Не греть')])
export const extra = (...list: [string, string, number][]) => multi('extras', 'Добавить', list.map(([id, l, d]) => c(id, l, d)))

/* ---- Конструктор ---- */
export const builderOptions: OptionGroup[] = [
  single('size', 'Размер', [c('1', '1 кг', 0, '6–8 гостей'), c('2', '2 кг', 11500, '12–16 гостей'), c('3', '3 кг', 22500, '20–24 гостя')]),
  single('flavor', 'Вкус бисквита', [c('vanilla', 'Ванильный'), c('chocolate', 'Шоколадный', 800), c('honey', 'Медовый', 900), c('velvet', 'Красный бархат', 1000)]),
  single('filling', 'Начинка', [c('strawberry', 'Клубника'), c('mango', 'Манго и маракуйя', 900), c('caramel', 'Солёная карамель', 700), c('blueberry', 'Черника', 900)]),
  single('mousse', 'Мусс', [c('pistachio', 'Фисташковый', 1500), c('milk', 'Молочный'), c('choco', 'Шоколадный', 700), c('coffee', 'Кофейный', 700)], 'milk'),
  multi('decor', 'Оформление', [c('drip', 'Глазурь с подтёками', 1200), c('berries', 'Свежая клубника', 1800), c('cream', 'Шапочки крема', 900), c('curls', 'Белый шоколад', 1300), c('nuts', 'Дроблёная фисташка', 1100)]),
]
