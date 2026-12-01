import React from 'react'
import { EncryptedText } from '@/components/ui/encrypted-text'
import { ArrowUpRight, MessageCircle } from 'lucide-react'

function Navbar() {
  const handleOAuthLogin = () => {
    window.location.href = `${import.meta.env.VITE_BACKEND_URI}oauth2/authorization/google`
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 pt-4 sm:px-6 lg:px-10">
      <div className="mx-auto flex max-w-7xl items-center justify-between rounded-2xl border border-white/[0.09] bg-[#0d0e14]/75 px-4 py-3 shadow-[0_12px_50px_rgba(0,0,0,0.22)] backdrop-blur-xl sm:px-6">
        <a
          href="#home"
          className="flex w-fit items-center gap-2.5 text-lg font-extrabold tracking-tight text-white transition sm:text-xl"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-400/15 text-violet-200 ring-1 ring-violet-200/20">
            <MessageCircle size={17} strokeWidth={2.2} />
          </span>
          <EncryptedText
            text="chatty"
            encryptedClassName="text-neutral-500"
            revealedClassName="text-white"
            revealDelayMs={100}
          />
        </a>

        <nav aria-label="Main navigation" className="hidden items-center gap-8 text-sm font-medium text-slate-400 md:flex">
          <a href="#Service" className="transition hover:text-white">How it works</a>
          <a href="#About" className="transition hover:text-white">Why Chatty</a>
          <a href="#Contact" className="transition hover:text-white">About us</a>
        </nav>

        <div className="flex items-center gap-3">
          <span className="hidden items-center gap-2 text-xs text-slate-400 sm:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.75)]" />
            A little more human
          </span>
          <button
            onClick={handleOAuthLogin}
            className="group flex min-h-10 items-center gap-2 rounded-xl bg-white px-4 text-sm font-bold text-slate-950 transition hover:bg-violet-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300"
          >
            Get started
            <ArrowUpRight size={15} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </header>
  )
}

export default Navbar
