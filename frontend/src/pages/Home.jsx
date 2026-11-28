import Hero from '../components/Hero'
import Services from '../components/Services'
import Solutions from '../components/Solutions'
import Testimonials from '../components/Testimonials'
import Clients from '../components/Clients'
import ContactSection from '../components/ContactSection'

export default function Home() {
  return (
    <>
      <Hero />
      <Services detailed={false} />
      <Solutions />
      <Testimonials />
      <Clients />
      <ContactSection />
    </>
  )
}
