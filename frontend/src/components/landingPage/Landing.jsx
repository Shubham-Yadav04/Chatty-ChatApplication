import { useEffect, useState } from 'react'
import HeroSection from './Hero/HeroSection'
import Navbar from '../NavBar/Navbar'
import Info from './Info/Info'
import Footer from './footer/Footer'
import DummyChat from './DummyChat/DummyChat'
import './landingPage.css'

function Landing() {
  const [theme, setTheme] = useState(() => {
    const savedTheme = window.localStorage.getItem('chatty.theme')
    if (savedTheme === 'light' || savedTheme === 'dark') return savedTheme
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
  })

  useEffect(() => {
    window.localStorage.setItem('chatty.theme', theme)
    document.documentElement.dataset.theme = theme
  }, [theme])

  return (
    <main className="landing-shell" data-theme={theme}>
      <Navbar
        theme={theme}
        onToggleTheme={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')}
      />
      <HeroSection />
      <DummyChat />
      <Info />
      <Footer />
    </main>
  )
}

export default Landing
