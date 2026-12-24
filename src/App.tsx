import { Hero } from './sections/Hero'
import { Capabilities } from './sections/Capabilities'
import { Featured } from './sections/Featured'
import { PrivateShowcase } from './sections/PrivateShowcase'
import { Archive } from './sections/Archive'

export default function App() {
  return (
    <main>
      <Hero />
      <Capabilities />
      <Featured />
      <PrivateShowcase />
      <Archive />
    </main>
  )
}
