import { Hero } from './sections/Hero'
import { Capabilities } from './sections/Capabilities'
import { Featured } from './sections/Featured'
import { PrivateShowcase } from './sections/PrivateShowcase'
import { Archive } from './sections/Archive'
import { Learning } from './sections/Learning'
import { Contact } from './sections/Contact'
import { Footer } from './components/Footer'

export default function App() {
  return (
    <main>
      <Hero />
      <Capabilities />
      <Featured />
      <PrivateShowcase />
      <Archive />
      <Learning />
      <Contact />
      <Footer />
    </main>
  )
}
