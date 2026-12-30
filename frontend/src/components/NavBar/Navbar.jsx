import { ArrowUpRight, MessageCircle, Moon, Sun } from 'lucide-react'
import { EncryptedText } from '@/components/ui/encrypted-text'
import { beginOAuthLogin } from '../../utils/auth'

function Navbar({ theme, onToggleTheme }) {
  const ThemeIcon = theme === 'dark' ? Sun : Moon

  return (
    <header className="landing-nav fixed inset-x-0 top-0 z-50 px-4 pt-4 sm:px-6 lg:px-10">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-1 py-3 sm:px-2">
        <a href="#home" className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight sm:text-xl">
          <span className="landing-brand-mark flex h-8 w-8 items-center justify-center rounded-xl">
            <MessageCircle size={17} strokeWidth={2} />
          </span>
          <EncryptedText
            text="chatty"
            encryptedClassName="text-neutral-500"
            revealedClassName="landing-brand-name"
            revealDelayMs={100}
          />
        </a>

        <nav aria-label="Main navigation" className="landing-nav-links hidden items-center gap-8 rounded-full border px-7 py-3 text-sm font-medium backdrop-blur-xl md:flex">
          <a href="#Service">How it works</a>
          <a href="#About">Why Chatty</a>
          <a href="#Contact">About us</a>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            className="landing-theme-button flex h-10 w-10 items-center justify-center rounded-xl border transition"
          >
            <ThemeIcon size={17} />
          </button>
          <button type="button" onClick={() => beginOAuthLogin()} className="landing-nav-cta group flex min-h-10 items-center gap-2 rounded-xl px-3 text-xs font-bold transition sm:px-4 sm:text-sm">
            Get started
            <ArrowUpRight size={15} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </header>
  )
}

export default Navbar
