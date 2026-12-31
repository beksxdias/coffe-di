import { BubbleBar } from '../sections/BubbleBar'
import { CakeWalk } from '../sections/CakeWalk'
import { CoffeeMenu } from '../sections/CoffeeMenu'
import { BuilderTeaser, DessertTable, ShopWindow } from '../sections/Finale'
import { Journey } from '../sections/Journey'
import { useTitle } from '../lib/useTitle'

export default function Home() {
  useTitle()
  return (<><Journey /><CoffeeMenu /><CakeWalk /><BubbleBar /><DessertTable /><BuilderTeaser /><ShopWindow /></>)
}
